/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

// Logged errors include request headers and bodies (tokens, passwords), and
// device logs are readable outside the app.
if (!__DEV__) {
  ['log', 'info', 'debug', 'warn', 'error'].forEach(level => {
    console[level] = () => {};
  });
}

AppRegistry.registerComponent(appName, () => App);
