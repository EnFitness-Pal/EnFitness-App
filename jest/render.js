import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Provider } from 'react-redux';
import { AuthContext } from '../src/context/AuthContext';
import { AxiosContext } from '../src/context/AxiosContext';
import { store } from '../src/redux/store';

export const PERSON = {
  FullName: 'Test Person',
  EmailAddress: 'test@example.com',
  Description: 'Hello',
  Avatar: 'https://example.com/old.jpg',
  Sex: true,
  Age: 30,
  Height: 180,
  Weight: 60,
  BodyFat: 20,
  ActivityLevel: 1,
  WeightGoal: 2,
  MacroNutrients: 0,
  IsPremium: false,
};

export const navigation = { navigate: jest.fn(), push: jest.fn(), goBack: jest.fn(), replace: jest.fn() };

export const flush = async () => {
  for (let i = 0; i < 10; i++) {
    await act(async () => {
      await Promise.resolve();
    });
  }
};

export const wrap = (element, { person = PERSON, auth = {}, getPersonStack = jest.fn(async () => {}) } = {}) => (
  <Provider store={store}>
    <AuthContext.Provider value={{ userID: 1, ...auth }}>
      <AxiosContext.Provider value={{ person, getPersonStack }}>{element}</AxiosContext.Provider>
    </AuthContext.Provider>
  </Provider>
);

const mounted = [];

export async function mount(element, options) {
  let tree;
  await act(async () => {
    tree = renderer.create(wrap(element, options));
  });
  mounted.push(tree);
  await flush();
  return tree;
}

export async function unmountAll() {
  for (const tree of mounted.splice(0)) {
    await act(async () => tree.unmount());
  }
}

// Calls a handler such as onPress of the element, and waits for what it does.
export async function run(element, handler = 'onPress', ...args) {
  await act(async () => {
    element.props[handler](...args);
  });
  await flush();
}

export const findBy = (tree, prop, value) =>
  tree.root.findAll((node) => node.props[prop] === value && node.props.onPress)[0];

export const httpError = (status, data) =>
  Object.assign(new Error(`http ${status}`), { response: { status, data } });
