import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {AuthContext} from './AuthContext';
import { getPerson } from '../api/Person';

export const AxiosContext = createContext();

// The profile of the signed-in user.
export const AxiosProvider = ({ children }) => {
    const [person, setPerson] = useState(null);
    const { isLoggedIn, userID } = useContext(AuthContext);

    // Drop the profile on sign-out so the next user never sees it.
    useEffect(() => {
        if (!userID) {
            setPerson(null);
        }
    }, [userID]);

    // Keeps the last known profile when the API cannot be reached.
    const getPersonStack = useCallback(async (id) => {
        try {
            const { data } = await getPerson(id);
            setPerson(data);
        } catch (err) {
            console.log('Could not load the profile:', err.message);
        }
    }, []);

    useEffect(() => {
        isLoggedIn();
    }, [isLoggedIn]);

    const value = useMemo(() => ({ person, getPersonStack }), [person, getPersonStack]);

    return (
        <AxiosContext.Provider value={value}>
            {children}
        </AxiosContext.Provider>
    );
};
