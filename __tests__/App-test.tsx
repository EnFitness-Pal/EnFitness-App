/**
 * @format
 */

import 'react-native';
import React from 'react';
import App from '../App';

// Note: test renderer must be required after react-native.
import renderer, {act} from 'react-test-renderer';

it('starts at the welcome screens without a session', async () => {
  let app: renderer.ReactTestRenderer;
  await act(async () => {
    app = renderer.create(<App />);
  });
  // The preferences and the session are read one after the other.
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 200));
  });
  expect(JSON.stringify(app!.toJSON())).toContain('start your journey');
  await act(async () => app.unmount());
});
