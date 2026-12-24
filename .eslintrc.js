module.exports = {
  root: true,
  extends: ['@react-native-community', 'prettier'],
  rules: {
    // The code base is not formatted with Prettier yet. Turn this on together
    // with one commit that only reformats.
    'prettier/prettier': 'off',
    // Many screens still style small things in place.
    'react-native/no-inline-styles': 'off',
    // Navigation options such as tabBarIcon take functions.
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],
  },
  overrides: [
    {
      files: ['__tests__/**', 'jest/**'],
      env: { jest: true, node: true },
    },
  ],
};
