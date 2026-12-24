import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';
import {api, publicApi, signOut} from '../src/api/client';
import {
  endSession,
  getPersonId,
  getSession,
  restoreSession,
  startSession,
} from '../src/services/session';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-keychain', () => {
  let stored = false;
  return {
    ACCESSIBLE: {WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'x'},
    setGenericPassword: jest.fn(async (username, password) => {
      stored = {username, password};
    }),
    getGenericPassword: jest.fn(async () => stored),
    resetGenericPassword: jest.fn(async () => {
      stored = false;
    }),
  };
});

const NAME_ID =
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';
const encode = value =>
  Buffer.from(JSON.stringify(value)).toString('base64url');
const token = (seconds, tag = '') =>
  [
    encode({alg: 'none'}),
    encode({[NAME_ID]: '42', exp: Date.now() / 1000 + seconds, tag}),
    'sig',
  ].join('.');
const session = accessToken => ({accessToken, refreshToken: 'r1'});
const reply = (config, status, data = {}) => {
  const response = {status, data, config, headers: {}};
  return status < 400
    ? Promise.resolve(response)
    : Promise.reject(
        Object.assign(new Error('http ' + status), {config, response}),
      );
};

let refresh;
beforeEach(async () => {
  await endSession();
  await AsyncStorage.clear();
  refresh = jest.fn(config =>
    reply(config, 200, {Value: {Token: token(600, 'new'), RefreshToken: 'r2'}}),
  );
  publicApi.defaults.adapter = refresh;
  api.defaults.adapter = jest.fn(config => reply(config, 200));
});

test('reads the person id from the token', () => {
  expect(getPersonId(token(600))).toBe(42);
  expect(getPersonId('garbage')).toBeNull();
});

test('sends the token, and nothing when signed out', async () => {
  await expect(api.get('/api/x')).rejects.toThrow('Not signed in');
  expect(api.defaults.adapter).not.toHaveBeenCalled();

  const accessToken = token(600);
  await startSession(session(accessToken));
  const {config} = await api.get('/api/x');
  expect(config.headers.Authorization).toBe(`Bearer ${accessToken}`);
});

test('never sends the token to another host', async () => {
  await startSession(session(token(600)));
  const {config} = await api.get('https://evil.example/x');
  expect(api.getUri(config).startsWith(api.defaults.baseURL)).toBe(true);
});

test('parallel requests share one refresh and store the new tokens', async () => {
  await startSession(session(token(-10)));
  await Promise.all([api.get('/a'), api.get('/b'), api.get('/c')]);
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(getSession().refreshToken).toBe('r2');
  expect(
    JSON.parse((await Keychain.getGenericPassword()).password).refreshToken,
  ).toBe('r2');
});

test('a 401 is retried once with the same body', async () => {
  await startSession(session(token(600, 'old')));
  api.defaults.adapter = jest
    .fn(config => reply(config, 401))
    .mockImplementationOnce(config => reply(config, 401));
  await expect(api.post('/a', {n: 1})).rejects.toThrow('http 401');
  expect(api.defaults.adapter).toHaveBeenCalledTimes(2);
  expect(api.defaults.adapter.mock.calls[1][0].data).toBe('{"n":1}');
  expect(refresh).toHaveBeenCalledTimes(1);
});

test('signs out when the refresh is rejected, but not when offline', async () => {
  await startSession(session(token(-10)));
  publicApi.defaults.adapter = () => Promise.reject(new Error('Network Error'));
  await expect(api.get('/a')).rejects.toThrow('Network Error');
  expect(getSession()).not.toBeNull();

  publicApi.defaults.adapter = config => reply(config, 500);
  await expect(api.get('/a')).rejects.toThrow('http 500');
  expect(getSession()).toBeNull();
  expect(await Keychain.getGenericPassword()).toBe(false);
});

test('signing out during a refresh does not bring the session back', async () => {
  await startSession(session(token(-10)));
  const pending = api.get('/a');
  await endSession();
  await expect(pending).rejects.toThrow();
  expect(getSession()).toBeNull();
  expect(await Keychain.getGenericPassword()).toBe(false);
});

test('moves tokens from AsyncStorage to the keychain', async () => {
  const accessToken = token(600);
  await AsyncStorage.multiSet([
    ['AccessToken', accessToken],
    ['RefreshToken', 'r1'],
  ]);
  expect((await restoreSession()).accessToken).toBe(accessToken);
  expect(await AsyncStorage.getItem('AccessToken')).toBeNull();
  expect((await restoreSession()).accessToken).toBe(accessToken);
});

test('ignores a keychain session left over from a previous install', async () => {
  await startSession(session(token(600)));
  await AsyncStorage.clear();
  expect(await restoreSession()).toBeNull();
});

test('signing out revokes the token on the server', async () => {
  const accessToken = token(600);
  await startSession(session(accessToken));
  await signOut();
  const [config] = api.defaults.adapter.mock.calls[0];
  expect(config.url).toBe('/api/token/revoke');
  expect(config.headers.Authorization).toBe(`Bearer ${accessToken}`);
  expect(getSession()).toBeNull();
});

test('signing out works offline and when the server hangs', async () => {
  await startSession(session(token(600)));
  api.defaults.adapter = () => Promise.reject(new Error('Network Error'));
  await signOut();
  expect(getSession()).toBeNull();

  await startSession(session(token(600)));
  api.defaults.adapter = () => new Promise(() => {});
  await signOut();
  expect(getSession()).toBeNull();
});
