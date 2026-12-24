import jwt_decode from 'jwt-decode';
import { clearSession, loadSession, saveSession } from './tokenStorage';

const PERSON_ID_CLAIMS = [
    'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier',
    'nameid',
];

let current = null;
const listeners = new Set();

const publish = (session) => {
    current = session;
    listeners.forEach(listener => listener(session));
};

export const getSession = () => current;

export function onSessionChange(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

// The API is keyed by person id, which is only in the token. The UserId in the
// login response is the account id and may differ from it.
export function getPersonId(accessToken) {
    try {
        const claims = jwt_decode(accessToken);
        const id = Number(PERSON_ID_CLAIMS.map(name => claims[name]).find(Boolean));
        return Number.isInteger(id) && id > 0 ? id : null;
    } catch (err) {
        return null;
    }
}

export function isAccessTokenExpired(accessToken) {
    try {
        // Refresh slightly early so the token cannot expire in flight.
        return jwt_decode(accessToken).exp <= Date.now() / 1000 + 30;
    } catch (err) {
        return true;
    }
}

// Storage writes run in order, so signing out during a token refresh cannot
// leave the refreshed tokens behind.
let storageQueue = Promise.resolve();
const enqueue = (write) => {
    storageQueue = storageQueue.then(write).catch(() => {
        console.warn('Could not update the stored session');
    });
    return storageQueue;
};

export function startSession(session) {
    publish(session);
    return enqueue(() => saveSession(session));
}

export async function restoreSession() {
    const session = await loadSession();
    publish(session);
    return session;
}

export function endSession() {
    publish(null);
    return enqueue(clearSession);
}
