import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { Alert } from 'react-native';
import { TriggerCount, signIn } from '../api/Auth/SignIn';
import { signOut } from '../api/client';
import { apiErrorMessage } from '../api/errors';
import { endSession, getPersonId, onSessionChange, restoreSession, startSession } from '../services/session';
import { store } from '../redux/store';
import { signedOut } from '../redux/actions';

export const AuthProvider = ({ children }) => {
    // Until the stored session has been read: which screens to show is unknown.
    const [starting, setStarting] = useState(true);
    // While signing in or out.
    const [loading, setLoading] = useState(false);
    const [session, setSession] = useState(null);
    const signedIn = Boolean(session?.refreshToken);
    const userID = getPersonId(session?.accessToken) ?? undefined;

    useEffect(() => onSessionChange((next) => {
        setSession(next);
        if (!next) {
            store.dispatch(signedOut());
        }
    }), []);

    const login = useCallback(async (email, password) => {
        setLoading(true);
        try {
            const { data } = await signIn(email, password);
            if (!getPersonId(data?.Token)) {
                Alert.alert('Login Error', 'Could not sign in. Please try again.');
                return;
            }
            await startSession({
                accessToken: data.Token,
                refreshToken: data.RefreshToken,
                tokenExpired: data.TokenExpired,
            });
        } catch (err) {
            Alert.alert('Login Error', apiErrorMessage(err, 'Email or password is incorrect'));
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        setLoading(true);
        await signOut();
        setLoading(false);
    }, []);

    // Restores the stored session and resolves to the person id, if signed in.
    const isLoggedIn = useCallback(async () => {
        try {
            const restored = await restoreSession();
            const personId = getPersonId(restored?.accessToken);
            if (!personId) {
                return null;
            }
            if (restored.tokenExpired && new Date(restored.tokenExpired) < new Date()) {
                await endSession();
                Alert.alert('Too Long!', 'Please login again.');
                return null;
            }
            // Not worth waiting for: offline this would hold up the start.
            TriggerCount(personId).catch(() => {});
            return personId;
        } catch (err) {
            console.warn('Could not restore the session');
            return null;
        } finally {
            setStarting(false);
        }
    }, []);

    const value = useMemo(
        () => ({ login, logout, isLoggedIn, starting, loading, signedIn, userID }),
        [login, logout, isLoggedIn, starting, loading, signedIn, userID],
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export const AuthContext = createContext();
