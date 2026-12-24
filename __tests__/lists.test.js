import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { api } from '../src/api/client';
import { getExercises } from '../src/api/Exercise';
import usePagedList from '../src/hooks/usePagedList';
import reducer, { deleteFoodSuccess, getAllFoodSuccess } from '../src/redux/features/favorites/foodSlice';
import { httpError } from '../jest/render';

const reply = (data) => jest.spyOn(api, 'get').mockResolvedValue({ data });

test('searching for exercises sends what the API reads', async () => {
  const get = reply({ Data: [], TotalPages: 1 });
  await getExercises({ pageNumber: 2, pageSize: 10, search: 'push up' });
  const [url, config] = get.mock.calls[0];
  const query = new URL(api.getUri({ url, ...config })).searchParams;
  expect(query.get('queryFilter')).toBe('push up');
});

test('a 404 is an empty list', async () => {
  jest.spyOn(api, 'get').mockRejectedValue(httpError(404));
  await expect(getExercises({ pageNumber: 1, pageSize: 10, search: 'zzz' })).resolves.toMatchObject({ Data: [] });
});

test('removing the last favorite dish empties the list', () => {
  const favorite = { RecipeId: 5, UserFavoritesId: 50 };
  expect(reducer(undefined, getAllFoodSuccess([favorite])).food).toEqual([favorite]);
  const state = reducer(reducer(undefined, getAllFoodSuccess([favorite])), deleteFoodSuccess(50));
  expect(state.food).toEqual([]);
});

describe('usePagedList', () => {
  let list;
  let tree;
  const List = ({ load }) => {
    list = usePagedList(load);
    return null;
  };
  const show = (load) => act(async () => {
    tree = tree ?? renderer.create(<List load={load} />);
    tree.update(<List load={load} />);
  });
  const page = (TotalPages, ...ids) => ({ TotalPages, Data: ids.map((Id) => ({ Id })) });
  const ids = () => list.items.map(({ Id }) => Id);
  afterEach(async () => {
    await act(async () => tree.unmount());
    tree = undefined;
  });

  test('adds pages without repeating rows and stops at the last one', async () => {
    const load = jest.fn(async (number) => number === 1 ? page(2, 1, 2) : page(2, 2, 3));
    await show(load);
    await act(async () => list.loadMore());
    expect(ids()).toEqual([1, 2, 3]);
    await act(async () => list.loadMore());
    expect(load).toHaveBeenCalledTimes(2);
  });

  test('a new search that finds nothing or fails does not keep the old rows', async () => {
    await show(async () => page(1, 1));
    await show(async () => page(0));
    expect(ids()).toEqual([]);
    await show(async () => page(1, 1));
    await show(async () => {
      throw new Error('offline');
    });
    expect(ids()).toEqual([]);
    expect(list.error.message).toBe('offline');
  });

  test('ignores a late answer to an older search', async () => {
    let answerOld;
    await show(() => new Promise((resolve) => {
      answerOld = resolve;
    }));
    await show(async () => page(1, 2));
    await act(async () => answerOld(page(1, 1)));
    expect(ids()).toEqual([2]);
  });
});
