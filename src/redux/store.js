import {combineReducers, configureStore, applyMiddleware} from '@reduxjs/toolkit';
import stateReducer from './features/state/stateSlice'
import favReducer from './features/favorites/favSlice'
import foodReducer from './features/favorites/foodSlice'
import premiumReducer from './features/premium/premiumSlice'
import { signedOut } from './actions'
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist'

const persistConfig = {
  key: 'root',
  version: 1,
  storage:AsyncStorage,
  // Only UI preferences go to disk: the rest is personal data (favorites,
  // PayPal reference) and is loaded again from the API.
  whitelist: ['state'],
}

const appReducer = combineReducers({
  state: stateReducer,
  favorite: favReducer,
  food: foodReducer,
  premium: premiumReducer,
})

const rootReducer = (state, action) =>
  appReducer(signedOut.match(action) ? { state: state?.state } : state, action)

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
        immutableCheck: false,
        serializableCheck: false,
    }),
})

export let persistor = persistStore(store)