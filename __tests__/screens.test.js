import React from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';
import renderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ImagePicker from 'react-native-image-crop-picker';
import storage from '@react-native-firebase/storage';
import { api } from '../src/api/client';
import { store } from '../src/redux/store';
import { signedOut } from '../src/redux/actions';
import { PERSON, findBy, flush, httpError, mount, navigation, run, unmountAll, wrap } from '../jest/render';

jest.mock('@react-navigation/native', () => {
  const { useEffect } = require('react');
  // Always the same object, like the real one, or effects run again and again.
  const mockNavigation = { navigate: jest.fn(), push: jest.fn(), goBack: jest.fn() };
  return {
    useNavigation: () => mockNavigation,
    useFocusEffect: (effect) => useEffect(effect, [effect]),
    NavigationContainer: ({ children }) => children,
  };
});
jest.mock('@react-navigation/material-top-tabs', () => ({
  createMaterialTopTabNavigator: () => ({ Navigator: () => null, Screen: () => null }),
}));
jest.mock('axios', () => {
  const recipeApi = { get: jest.fn(async () => ({ data: [] })) };
  return { create: () => recipeApi };
});
jest.mock('../src/api/client', () => ({
  api: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
  publicApi: { get: jest.fn(), post: jest.fn() },
  signOut: jest.fn(),
}));

const modal = (tree) => tree.root.findAllByType('Modal')[0];
const buttonsIn = (node) => node.findAll((x) => typeof x.type === 'function' && x.props.title && x.props.onPress);
const icon = (tree, index) => tree.root.findAllByType('RNEButton')[index].props.icon.name;
const lastAlert = () => Alert.alert.mock.calls[Alert.alert.mock.calls.length - 1]?.join(' ');

// Answers with the first entry whose text is in the address.
const answer = (method, answers) => {
  api[method].mockImplementation(async (url) => {
    const [, reply] = answers.find(([part]) => url.includes(part)) ?? [];
    if (reply instanceof Error) {
      throw reply;
    }
    return { data: reply ?? {} };
  });
};

beforeEach(async () => {
  jest.clearAllMocks();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  ['get', 'post', 'put', 'delete'].forEach((method) => answer(method, []));
  await AsyncStorage.clear();
  store.dispatch(signedOut());
});
afterEach(unmountAll);

// Catches missing imports and values that are not there yet.
describe.each(Object.entries({
  Bookmarks: {}, ConfirmPass: { email: 'a@example.com' }, CreatePost: {}, ExerciseCategories: { data: 'Chest' }, ExerciseFav: {},
  FoodCategories: {}, FoodFav: {}, ForgotScreen: {}, HomeScreen: {}, InsigntScreen: {}, MealPlan: {},
  MealPlanDetail: { item: { week: {} } }, MealPlanner: {}, NewsFeed: {}, PlanScreen: {}, PremiumScreen: {},
  ProfileScreen: {}, RecipeDetails: { item: { id: 1 } }, Settings: {}, SignInScreen: {}, SignUpScreen: { data: {} },
  UpdateBMI: {}, UpdateProfile: {}, VerifyScreen: { email: 'a@example.com' }, WorkoutCategories: {}, WorkoutDetail: { item: { Id: 1 } },
  WorkoutFav: {}, WorkoutPlanDetail: { item: {} }, WorkoutPlanner: {}, YourPlan: {},
  'Infomation/AgeScreen': {}, 'Infomation/BaselineScreen': {}, 'Infomation/BFScreen': {}, 'Infomation/GWScreen': {},
  'Infomation/HeightScreen': {}, 'Infomation/MacroNutrients': {}, 'Infomation/SexScreen': {}, 'Infomation/WeightScreen': {},
}))('%s opens', (name, params) => {
  const Screen = require(`../src/screens/${name}`).default;
  const open = (person) => mount(<Screen navigation={navigation} route={{ params }} />, { person });

  test('with empty answers and no profile yet', async () => {
    expect(await open(null)).toBeTruthy();
  });

  test('offline', async () => {
    ['get', 'post'].forEach((method) => answer(method, [['', new Error('offline')]]));
    expect(await open(PERSON)).toBeTruthy();
  });
});

describe('profile', () => {
  const UpdateProfile = require('../src/screens/UpdateProfile').default;
  const upload = (result) => {
    const task = Object.assign(result, { on: jest.fn() });
    storage.mockReturnValue({ ref: () => ({ putFile: () => task, getDownloadURL: async () => 'https://example.com/new.jpg' }) });
  };
  const pickAndSave = async () => {
    ImagePicker.openPicker.mockResolvedValue({ path: 'file:///tmp/a.jpg' });
    const tree = await mount(<UpdateProfile navigation={navigation} />);
    await run(findBy(tree, 'accessibilityLabel', 'Edit'));
    await run(tree.root.findAllByType(TouchableOpacity)
      .find((x) => x.findAllByType(Text).some(({ props }) => props.children === 'Select Profile Picture')));
    await run(findBy(tree, 'title', 'Update'));
    return tree;
  };

  test('opens, and saves a new picture', async () => {
    upload(Promise.resolve());
    await pickAndSave();
    expect(api.put.mock.calls[0][1]).toMatchObject({ Avatar: 'https://example.com/new.jpg', Height: 180 });
  });

  test('a failed upload keeps the old picture', async () => {
    const failed = Promise.reject(new Error('upload'));
    failed.catch(() => {});
    upload(failed);
    await pickAndSave();
    expect(api.put).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalled();
  });
});

describe('body measurements', () => {
  const UpdateBMI = require('../src/screens/UpdateBMI').default;

  test.each([['no profile', null], ['an empty profile', {}], ['no height', { ...PERSON, Height: null }]])(
    'opens with %s', async (_, person) => {
      await expect(mount(<UpdateBMI navigation={navigation} />, { person })).resolves.toBeTruthy();
    });

  test('checks the limits of the API before saving', async () => {
    const Input = require('../src/components/Input').default;
    const tree = await mount(<UpdateBMI navigation={navigation} />);
    await run(findBy(tree, 'accessibilityLabel', 'Edit'));
    const bodyFat = () => tree.root.findAllByType(Input).find(({ props }) => props.value === '20' || props.value === '51');
    await run(bodyFat(), 'onChangeText', '51');
    await run(findBy(tree, 'title', 'Update'));
    expect(api.put).not.toHaveBeenCalled();
    expect(bodyFat().props.error).toMatch('between 0 and 50');
    await run(bodyFat(), 'onChangeText', '20');
    await run(findBy(tree, 'title', 'Update'));
    expect(api.put.mock.calls[0][1]).toMatchObject({ BodyFat: 20, FullName: PERSON.FullName });
  });
});

describe('workout plan', () => {
  const WorkoutPlanCard = require('../src/components/WorkoutPlanCard').default;
  const PlanScreen = require('../src/screens/PlanScreen').default;

  test('an exercise that ran out while the app was closed can be submitted', async () => {
    await AsyncStorage.setItem('TimeRemaining7', String(Date.now() - 10 * 60 * 1000));
    const tree = await mount(<WorkoutPlanCard item={{ Id: 7, Minutes: 5, Status: 'working' }} submitCountdown={jest.fn()} />);
    expect(findBy(tree, 'accessibilityLabel', 'Submit exercise')).toBeTruthy();
    expect(api.put.mock.calls).toEqual([['/api/workout-plan/7?triggerStr=done']]);
  });

  test('time goes on while the app is closed', async () => {
    await AsyncStorage.setItem('TimeRemaining7', String(Date.now() - 60 * 1000));
    const tree = await mount(<WorkoutPlanCard item={{ Id: 7, Minutes: 5, Status: 'working' }} submitCountdown={jest.fn()} />);
    expect(JSON.stringify(tree.toJSON())).toMatch(/0(4:00|3:5\d)/);
  });

  const plan = { Day1: [{ Id: 1, Minutes: 5, Status: 'done', TotalCalories: 10 }] };
  const submit = async () => {
    const tree = await mount(<PlanScreen />);
    await run(findBy(tree, 'accessibilityLabel', 'Submit exercise'));
    return tree;
  };

  test('an exercise that was not saved is not marked as done', async () => {
    answer('get', [['workout-plan', plan]]);
    answer('post', [['tracking-exercise', new Error('offline')]]);
    const tree = await submit();
    expect(api.put).not.toHaveBeenCalled();
    expect(modal(tree).props.isVisible).toBe(false);
    expect(lastAlert()).toMatch('Could not reach the server');
    expect(findBy(tree, 'accessibilityLabel', 'Submit exercise')).toBeTruthy();
  });

  test('a saved exercise is marked as done', async () => {
    answer('get', [['workout-plan', plan]]);
    const tree = await submit();
    expect(api.put).toHaveBeenCalledWith('/api/workout-plan/1?triggerStr=success');
    expect(findBy(tree, 'accessibilityLabel', 'Submit exercise')).toBeUndefined();
  });
});

describe('making a plan', () => {
  const WorkoutPlanner = require('../src/screens/WorkoutPlanner').default;

  test('the loading popup closes when it fails', async () => {
    answer('get', [['history', { WorkoutCount: 0 }]]);
    answer('post', [['gpt', httpError(429, { detail: 'No turns left today.' })]]);
    const tree = await mount(<WorkoutPlanner navigation={navigation} />);
    await run(findBy(tree, 'title', 'Create Workout Plan'));
    expect(api.post).toHaveBeenCalled();
    expect(tree.root.findAllByType('Modal').some(({ props }) => props.isVisible)).toBe(false);
    expect(lastAlert()).toMatch('No turns left today.');
  });

  test('no upgrade is offered when the turns cannot be loaded', async () => {
    answer('get', [['history', new Error('offline')]]);
    const tree = await mount(<WorkoutPlanner navigation={navigation} />, { person: { ...PERSON, IsPremium: true } });
    expect(findBy(tree, 'title', 'Create Workout Plan')).toBeTruthy();
    expect(findBy(tree, 'title', 'Upgrade plan to continue')).toBeUndefined();
  });
});

const day = { meals: [], nutrients: { calories: 1, carbohydrates: 1, fat: 1, protein: 1 } };
describe.each([
  ['workout', 'WorkoutPlanDetail', { Day1: [] }],
  ['meal', 'MealPlanDetail', { week: { monday: day } }],
])('joining a %s plan', (kind, name, item) => {
  const Screen = { WorkoutPlanDetail: () => require('../src/screens/WorkoutPlanDetail'), MealPlanDetail: () => require('../src/screens/MealPlanDetail') }[name]().default;
  const join = async () => {
    const tree = await mount(<Screen navigation={navigation} route={{ params: { item } }} />);
    await run(findBy(tree, 'title', `Join a ${kind} plan`));
    return tree;
  };

  test('the popup closes when saving fails', async () => {
    answer('get', [['check', false]]);
    answer('post', [[`${kind}-plan`, new Error('offline')]]);
    const tree = await join();
    expect(api.post).toHaveBeenCalled();
    expect(modal(tree).props.isVisible).toBe(false);
    expect(Alert.alert).toHaveBeenCalled();
  });

  test('the current plan stays when it cannot be removed', async () => {
    answer('get', [['check', true]]);
    answer('delete', [[`${kind}-plan`, new Error('offline')]]);
    const tree = await join();
    expect(buttonsIn(modal(tree)).length).toBeGreaterThan(0);
    expect(api.delete).not.toHaveBeenCalled();
    await run(findBy(tree, 'title', 'Yes, sure!'));
    expect(api.post).not.toHaveBeenCalled();
    expect(modal(tree).props.isVisible).toBe(false);
    expect(lastAlert()).toMatch('You still have your current plan');
  });
});

describe('favorites', () => {
  const Exercise = require('../src/components/Exercise').default;
  const { getAllFavSuccess } = require('../src/redux/features/favorites/favSlice');
  const heart = (tree) => tree.root.findAllByType('RNEButton')[1];

  test('a list row that is used again shows the heart of its new exercise', async () => {
    await act(async () => {
      store.dispatch(getAllFavSuccess([{ Id: 1, UserFavoritesId: 99 }]));
    });
    const tree = await mount(<Exercise item={{ Id: 1, Name: 'A' }} />);
    expect(icon(tree, 1)).not.toMatch('outline');
    await act(async () => tree.update(wrap(<Exercise item={{ Id: 2, Name: 'B' }} />)));
    await flush();
    expect(icon(tree, 1)).toMatch('outline');
    await run(heart(tree));
    expect(api.delete).not.toHaveBeenCalled();
    expect(api.post).toHaveBeenCalled();
  });

  test('a new favorite can be removed again, also when its id has to be loaded', async () => {
    answer('get', [['avorite', { Exercise: [{ Id: 3, UserFavoritesId: 33 }] }]]);
    const tree = await mount(<Exercise item={{ Id: 3, Name: 'C' }} />);
    await run(heart(tree));
    expect(icon(tree, 1)).not.toMatch('outline');
    await run(heart(tree));
    expect(api.delete.mock.calls[0][0]).toMatch(/33$/);
    expect(icon(tree, 1)).toMatch('outline');
  });

  test('the heart stays empty when adding fails', async () => {
    answer('post', [['', new Error('offline')]]);
    const tree = await mount(<Exercise item={{ Id: 4, Name: 'D' }} />);
    await run(heart(tree));
    expect(icon(tree, 1)).toMatch('outline');
    expect(Alert.alert).toHaveBeenCalled();
  });
});

test('home offers Premium with buttons that work', async () => {
  const ModalPre = require('../src/components/Modal').default;
  const HomeScreen = require('../src/screens/HomeScreen').default;
  answer('get', [['work-out', { Data: [{ Id: 1, IsPremium: true }], TotalPages: 1 }]]);
  const tree = await mount(<HomeScreen navigation={navigation} />);
  const list = tree.root.findAllByType('Carousel').find(({ props }) => props.data[0]?.IsPremium);
  const premium = () => tree.root.findByType(ModalPre).props;
  await act(async () => list.props.renderItem({ item: list.props.data[0], index: 0 }).props.onPress());
  expect(premium().isVisible).toBe(true);
  await act(async () => premium().onPressIgnore());
  expect(premium().isVisible).toBe(false);
});

describe('posts', () => {
  const CreatePost = require('../src/screens/CreatePost').default;
  const share = (tree, title) => run(tree.root.findAllByType(TouchableOpacity)
    .find((x) => x.findAllByType(Text).some(({ props }) => props.children === title)));

  test('the upload popup closes when the upload fails', async () => {
    const failed = Promise.reject(new Error('upload'));
    failed.catch(() => {});
    storage.mockReturnValue({ ref: () => ({ putFile: () => Object.assign(failed, { on: jest.fn() }) }) });
    const tree = await mount(<CreatePost navigation={navigation} route={{ params: { image: 'file:///a.jpg' } }} />);
    await share(tree, 'Share');
    expect(modal(tree).props.isVisible).toBe(false);
    expect(api.post).not.toHaveBeenCalled();
    expect(navigation.goBack).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalled();
  });

  test('a post can be edited', async () => {
    const post = { Id: 5, Status: 'old', Image: 'https://example.com/a.jpg', Video: null };
    const tree = await mount(<CreatePost navigation={navigation} route={{ params: { post } }} />);
    await run(tree.root.findByProps({ value: 'old' }), 'onChangeText', 'new');
    await share(tree, 'Save');
    const [url, body] = api.put.mock.calls[0];
    expect(url).toContain('5');
    expect(JSON.stringify(body)).toContain('"new"');
    expect(JSON.stringify(body)).toContain(post.Image);
    expect(navigation.goBack).toHaveBeenCalled();
  });
});

test('a failed sign-in keeps the sign-in screens and what was typed', async () => {
  let mounts = 0;
  jest.doMock('../src/navigation/infomation', () => {
    const { useEffect } = require('react');
    return () => {
      useEffect(() => {
        mounts++;
      }, []);
      return null;
    };
  });
  jest.doMock('../src/navigation/AppStack', () => () => null);
  const AppNavigation = require('../src/navigation/AppNavigation').default;
  const at = (loading) => wrap(<AppNavigation />, { auth: { loading, starting: false, signedIn: false } });
  let tree;
  await act(async () => {
    tree = renderer.create(at(false));
  });
  await act(async () => tree.update(at(true)));
  await act(async () => tree.update(at(false)));
  expect(mounts).toBe(1);
  await act(async () => tree.unmount());
});

describe('workout', () => {
  const WorkoutDetail = require('../src/screens/WorkoutDetail').default;
  const Input = require('../src/components/Input').default;
  const track = async () => {
    const tree = await mount(<WorkoutDetail navigation={navigation} route={{ params: { item: { Id: 1, ExerciseName: 'Squat' } } }} />);
    await run(findBy(tree, 'accessibilityLabel', 'Track this workout'));
    await run(tree.root.findByType(Input), 'onChangeText', '10');
    await run(findBy(tree, 'title', 'Tracking'));
    return tree;
  };

  test('the minutes can be entered again when the calories cannot be calculated', async () => {
    answer('post', [['generate-mets', httpError(429)]]);
    const tree = await track();
    expect(tree.root.findByType(Input).props.value).toBe('10');
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(Alert.alert).toHaveBeenCalled();
  });

  test('saves the calories per minute', async () => {
    answer('post', [['generate-mets', { METs: 6 }]]);
    await track();
    // 60 kg * 6 METs / 60 minutes
    expect(api.post.mock.calls[1]).toEqual(['/api/tracking-exercise/1', expect.objectContaining({ Calories: 6, Minutes: 10 })]);
  });
});

test('a recipe that is not found can be loaded again', async () => {
  const RecipeDetails = require('../src/screens/RecipeDetails').default;
  const recipeApi = require('axios').create();
  const tree = await mount(<RecipeDetails route={{ params: { item: { id: 8, title: 'Soup' } } }} />);
  expect(JSON.stringify(tree.toJSON())).toMatch('not available any more');
  recipeApi.get.mockResolvedValueOnce({ data: [{ id: 8, title: 'Soup', servings: 2 }] });
  await run(tree.root.findAllByType(Text).find(({ props }) => props.children === 'Try again'));
  expect(JSON.stringify(tree.toJSON())).not.toMatch('Try again');
});

describe('insight', () => {
  const InsigntScreen = require('../src/screens/InsigntScreen').default;
  const ModalGlobal = require('../src/components/ModalGlobal').default;

  test('deletes what was asked for last, after cancelling something else', async () => {
    const tree = await mount(<InsigntScreen />);
    const { renderContent } = tree.root.findByType('Accordion').props;
    const row = (title, item) => renderContent({ title, content: [item] }).props.renderItem({ item }).props;
    await act(async () => row('First', { Id: 11 }).onPressDel());
    await act(async () => tree.root.findByType(ModalGlobal).props.onCancel());
    await act(async () => row('Second', { TrackingExerciseId: 22 }).onPressDel());
    const loads = api.get.mock.calls.length;
    await run(tree.root.findByType(ModalGlobal), 'onConfirm');
    expect(api.delete.mock.calls).toEqual([['/api/tracking-exercise/22']]);
    // The totals and the chart are loaded again.
    expect(api.get.mock.calls.length).toBe(loads + 4);
  });

  test('today can be picked, and a day without anything shows zeros', async () => {
    answer('get', [['tracking', httpError(404)]]);
    const tree = await mount(<InsigntScreen />);
    const { toDay } = require('../src/utility/dates');
    expect(tree.root.findByType('CalendarStrip').props.maxDate).toBe(toDay(new Date()));
    expect(JSON.stringify(tree.toJSON())).not.toMatch('NaN');
  });
});

test('a recipe is tracked as the meal of the time of day', async () => {
  jest.useFakeTimers({ now: new Date(2026, 5, 1, 13, 0), doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  const RecipeDetails = require('../src/screens/RecipeDetails').default;
  const item = { id: 7, title: 'Soup', nutrition: { nutrients: [{ name: 'Calories', amount: 99.6 }] } };
  const tree = await mount(<RecipeDetails route={{ params: { item, type: 0 } }} />);
  await run(findBy(tree, 'accessibilityLabel', 'Track this meal'));
  jest.useRealTimers();
  expect(api.post.mock.calls[0][1]).toMatchObject({ MealType: 1, Calories: 100, Fat: 0 });
  expect(api.put).toHaveBeenCalledWith('/api/meal-plan/0?triggerStr=success');
});
