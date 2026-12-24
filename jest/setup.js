// Replaces the native modules, which do not exist in the tests. A component
// becomes an element with the given name that keeps its props.
global.mockElement = (name) => {
  const React = require('react');
  const Element = (props) => React.createElement(name, props, props.children);
  Element.displayName = name;
  return Element;
};

// A test that forgets to replace a request must not reach a real server.
jest.mock('../src/config/secrets', () => ({ SPOONACULAR_API_KEY: 'test' }), { virtual: true });
global.fetch = jest.fn(async () => {
  throw new Error('The tests have no network');
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-keychain', () => ({
  ACCESSIBLE: {},
  setGenericPassword: jest.fn(async () => true),
  getGenericPassword: jest.fn(async () => false),
  resetGenericPassword: jest.fn(async () => true),
}));
jest.mock('@react-native-firebase/storage', () => jest.fn());
jest.mock('react-native-image-crop-picker', () => ({ openPicker: jest.fn() }));
jest.mock('react-native-image-picker', () => ({ launchImageLibrary: jest.fn() }));

jest.mock('react-native-fast-image', () =>
  Object.assign(global.mockElement('FastImage'), { resizeMode: {} }));
jest.mock('react-native-snap-carousel', () =>
  Object.assign(global.mockElement('Carousel'), { __esModule: true, default: global.mockElement('Carousel'), Pagination: global.mockElement('Pagination') }));
jest.mock('@rneui/themed', () => ({
  Button: global.mockElement('RNEButton'),
  Tooltip: global.mockElement('Tooltip'),
  SearchBar: global.mockElement('SearchBar'),
}));
jest.mock('@rneui/base', () => ({
  Button: global.mockElement('RNEButton'),
  BottomSheet: global.mockElement('BottomSheet'),
  SearchBar: global.mockElement('SearchBar'),
  Switch: global.mockElement('Switch'),
}));
jest.mock('@miblanchard/react-native-slider', () => ({ Slider: global.mockElement('Slider') }));
jest.mock('lottie-react-native', () => global.mockElement('Lottie'));
jest.mock('react-native-calendar-strip', () => global.mockElement('CalendarStrip'));
jest.mock('react-native-calendars', () => ({ Calendar: global.mockElement('Calendar') }));
jest.mock('react-native-circular-progress', () => ({
  AnimatedCircularProgress: ({ children }) => children?.() ?? null,
}));
jest.mock('react-native-circular-progress-indicator', () => global.mockElement('CircularProgress'));
jest.mock('react-native-collapsible/Accordion', () => global.mockElement('Accordion'));
jest.mock('react-native-dropdown-picker', () => global.mockElement('DropDownPicker'));
jest.mock('react-native-gesture-handler', () => ({
  ScrollView: global.mockElement('ScrollView'),
  Swipeable: global.mockElement('Swipeable'),
}));
jest.mock('react-native-highlight-words', () => global.mockElement('Highlighter'));
jest.mock('react-native-keycode', () => ({ KeycodeInput: global.mockElement('KeycodeInput') }));
jest.mock('react-native-modal', () => global.mockElement('Modal'));
// Animated.createAnimatedComponent only takes class components.
jest.mock('react-native-pager-view', () => {
  const React = require('react');
  return class PagerView extends React.Component {
    render() {
      return React.createElement('PagerView', this.props, this.props.children);
    }
  };
});
jest.mock('react-native-progress', () => ({ Bar: global.mockElement('ProgressBar') }));
jest.mock('react-native-render-html', () => global.mockElement('HTML'));
jest.mock('react-native-ruler-picker', () => ({ RulerPicker: global.mockElement('RulerPicker') }));
jest.mock('react-native-timeline-flatlist', () => global.mockElement('Timeline'));
jest.mock('react-native-video', () => global.mockElement('Video'));
jest.mock('react-native-webview', () => global.mockElement('WebView'));
jest.mock('react-native-wheely', () => global.mockElement('WheelPicker'));
jest.mock('react-native-vector-icons/AntDesign', () => global.mockElement('AntDesign'));
jest.mock('react-native-vector-icons/Entypo', () => global.mockElement('Entypo'));
jest.mock('react-native-vector-icons/Feather', () => global.mockElement('Feather'));
jest.mock('react-native-vector-icons/FontAwesome5', () => global.mockElement('FontAwesome5'));
jest.mock('react-native-vector-icons/Fontisto', () => global.mockElement('Fontisto'));
jest.mock('react-native-vector-icons/Ionicons', () => global.mockElement('Ionicons'));
jest.mock('react-native-vector-icons/MaterialCommunityIcons', () => global.mockElement('MaterialCommunityIcons'));
jest.mock('react-native-vector-icons/MaterialIcons', () => global.mockElement('MaterialIcons'));
