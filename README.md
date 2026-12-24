
# EnFitnessPal - A Mobile Application for Fitness and Nutrition Tracking

EnFitness Pal will provide users with a mobile application that helps them exercise and track their daily calorie consumption.

## Prerequisites

- [Node.js 18](https://nodejs.org) (see `.node-version`) and [Yarn 1](https://classic.yarnpkg.com)
- [Watchman](https://facebook.github.io/watchman)
- [JDK 11](https://adoptium.net/temurin/releases/?version=11)
- iOS: [Xcode](https://developer.apple.com/xcode), Ruby (see `.ruby-version`) and [Bundler](https://bundler.io). Bundler installs CocoaPods 1.17 from the `Gemfile`.
- Android: [Android Studio and the Android SDK](https://developer.android.com/studio)

## Base dependencies

- [axios](https://github.com/axios/axios) for networking.
- [react-navigation](https://reactnavigation.org/) for navigation.
- [@react-native-async-storage/async-storage](https://github.com/react-native-async-storage/async-storage) to store preferences, and [react-native-keychain](https://github.com/oblador/react-native-keychain) to store the session.
- [redux-toolkit](https://redux-toolkit.js.org/introduction/getting-started) and [redux-persist](https://github.com/rt2zz/redux-persist) for shared state.
- [react-native-firebase](https://rnfirebase.io/) to store pictures and videos.
- [react-native-vector-icons](https://github.com/oblador/react-native-vector-icons) for icons.

## Usage
### Project
1. Set up your computer with the `React Native CLI Quickstart` section of the [official documentation](https://reactnative.dev/docs/0.71/environment-setup). The project does not use Expo.
2. `git clone https://github.com/EnFitness-Pal/EnFitness-App`
3. `yarn` (not `npm install`: the versions are locked in `yarn.lock`)
4. Add your [Spoonacular](https://spoonacular.com/food-api) key to `src/config/secrets.js` (created by `yarn`, never committed).

### Android release signing

Create `android/keystore.properties` (never committed) with `storeFile`, `storePassword`, `keyAlias` and `keyPassword` of your release keystore. Without it, release builds are unsigned.

### iOS

1. `bundle install`
2. `cd ios && bundle exec pod install`
3. `yarn ios` (runs the app in the simulator)

To use your own Firebase project, replace `ios/GoogleService-Info.plist` with the [file of your project](https://firebase.google.com/docs/ios/setup#add-config-file).

### Android

1. Add an Android app to your Firebase project and copy its `google-services.json` to `android/app`. The repository has no such file yet, and the Google services Gradle plugin is not set up, so uploading pictures and videos does not work on Android.
2. `yarn android`

## Checks

- `yarn test` runs the tests in `__tests__`. They replace the native modules (`jest/setup.js`) and never call a server.
- `yarn lint` runs ESLint.

## Styleguide

The code follows the [ESLint config of the React Native community](https://github.com/facebook/react-native/tree/0.71-stable/packages/eslint-config-react-native-community).

# Screens

<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FSimulator%20Screenshot%20-%20iPhone%2014%20-%202023-06-15%20at%2016.33.56.png?alt=media&token=8d6f3fae-5549-48da-8c3f-13faf0aca7ed" width="390" height="844">
<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FSimulator%20Screenshot%20-%20iPhone%2014%20-%202023-06-15%20at%2016.34.09.png?alt=media&token=5deea916-ec56-434a-84ee-597dd4ad032e" width="390" height="844">
<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FSimulator%20Screenshot%20-%20iPhone%2014%20-%202023-06-15%20at%2016.34.50.png?alt=media&token=14633929-a388-474a-814e-bf5a857f30fd" width="390" height="844">
<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FSimulator%20Screenshot%20-%20iPhone%2014%20-%202023-06-15%20at%2016.35.03.png?alt=media&token=56ab148a-911a-480a-b42b-481f1bbfe8fb" width="390" height="844">
<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FSimulator%20Screenshot%20-%20iPhone%2014%20-%202023-06-15%20at%2016.35.14.png?alt=media&token=c581ab52-49e7-44d8-8497-8d321c000505" width="390" height="844">
<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FSimulator%20Screenshot%20-%20iPhone%2014%20-%202023-06-15%20at%2016.35.22.png?alt=media&token=0dcae5f8-8ca4-474e-aae3-93b71ffaa662" width="390" height="844">
<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FSimulator%20Screenshot%20-%20iPhone%2014%20-%202023-06-15%20at%2016.35.29.png?alt=media&token=742e2c92-764a-471f-a9d4-5f545043e053" width="390" height="844">
<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FSimulator%20Screenshot%20-%20iPhone%2014%20-%202023-06-15%20at%2016.35.42.png?alt=media&token=2b89a1f7-94fd-4902-a940-5d847d3f77e4" width="390" height="844">

# API

The app uses the ASP.NET Core API of EnFitness Pal and [Spoonacular](https://spoonacular.com/food-api) for recipes.

## Contributors
* [Lê Mạnh Duy - Back-end developer: ](https://www.facebook.com/marine.1616)

<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FScreenshot%202023-06-15%20at%2016.53.16.png?alt=media&token=bda6c0ab-31a1-4444-8153-ca6d80de3929" width="159" height="200">

* [Nguyễn Mạnh Đức - Front-end developer: ](https://www.facebook.com/taurusfbi04)

<img src="https://firebasestorage.googleapis.com/v0/b/capstoneproject-8ab42.appspot.com/o/screenshots%2FScreenshot%202023-06-15%20at%2016.53.42.png?alt=media&token=74025a48-d824-42fa-8fb3-6cd064571157" width="159" height="200">
