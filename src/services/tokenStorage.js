import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

// Tokens live in the iOS Keychain / Android Keystore, never in AsyncStorage.
const SERVICE = 'com.enfitnesspal.session';
const INSTALL_FLAG = 'SecureSessionInstalled';
const LEGACY_KEYS = ['AccessToken', 'RefreshToken', 'TokenExpired', 'UserID'];

export async function saveSession(session) {
    await Keychain.setGenericPassword('session', JSON.stringify(session), {
        service: SERVICE,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    await AsyncStorage.setItem(INSTALL_FLAG, '1');
}

export async function clearSession() {
    await Keychain.resetGenericPassword({ service: SERVICE });
    await AsyncStorage.multiRemove(LEGACY_KEYS);
}

// Older versions kept the tokens in AsyncStorage. Move them once, then wipe them.
async function migrateLegacySession() {
    const values = Object.fromEntries(await AsyncStorage.multiGet(LEGACY_KEYS));
    if (!values.AccessToken || !values.RefreshToken) {
        return null;
    }
    const session = {
        accessToken: values.AccessToken,
        refreshToken: values.RefreshToken,
        tokenExpired: values.TokenExpired,
    };
    await saveSession(session);
    await AsyncStorage.multiRemove(LEGACY_KEYS);
    return session;
}

export async function loadSession() {
    const migrated = await migrateLegacySession();
    if (migrated) {
        return migrated;
    }
    // The iOS Keychain survives an uninstall; AsyncStorage does not. Without the
    // flag this is a fresh install, so a leftover session must not be reused.
    if (!(await AsyncStorage.getItem(INSTALL_FLAG))) {
        await clearSession();
        return null;
    }
    const stored = await Keychain.getGenericPassword({ service: SERVICE });
    if (!stored) {
        return null;
    }
    try {
        return JSON.parse(stored.password);
    } catch (err) {
        await clearSession();
        return null;
    }
}
