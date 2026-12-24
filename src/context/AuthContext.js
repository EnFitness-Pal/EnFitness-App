import React, { createContext, useEffect, useState } from 'react'
import { Alert } from 'react-native';
import { forgot, verify } from '../api/Auth/Forgot';
import { TriggerCount, signIn } from '../api/Auth/SignIn';
import { signOut } from '../api/client';
import { apiErrorMessage } from '../api/errors';
import { endSession, getPersonId, onSessionChange, restoreSession, startSession } from '../services/session';
import { store } from '../redux/store';
import { signedOut } from '../redux/actions';
export const AuthProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [session, setSession] = useState(null);
    const token = {
        AccessToken: session?.accessToken,
        RefreshToken: session?.refreshToken,
    };
    const userID = getPersonId(session?.accessToken) ?? undefined;

    useEffect(() => onSessionChange((next) => {
        setSession(next);
        if (!next) {
            store.dispatch(signedOut());
        }
    }), []);

    const forgotpassword = (email) => { 
        setLoading(true);
        forgot(email)
            .then(res => {
                Alert.alert('Success', 'Please check your email to get new password.');
                setLoading(false);
            }
        ).catch(err => { 
                console.log('err:', err);
                Alert.alert('Error', 'Please check your email again.');
                setLoading(false);
                
            })
    }

    const login = async (email, password) => {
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
    }

    const logout = async () => {
        setLoading(true);
        await signOut();
        setLoading(false);
    }

    // Restores the stored session and resolves to the person id, if signed in.
    const isLoggedIn = async () => {
        setLoading(true);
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
            await TriggerCount(personId).catch(() => {});
            return personId;
        } catch (err) {
            console.warn('Could not restore the session');
            return null;
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthContext.Provider
            value={{
                login,
                logout,
                loading,
                token,
                setLoading,
                forgotpassword,
                userID,
                isLoggedIn,
            }}>
            {children}
        </AuthContext.Provider>
    )
}

export const AuthContext = createContext();
