import axios from 'axios';
import { baseURL } from '../utility';
import { endSession, getSession, isAccessTokenExpired, startSession } from '../services/session';

// For endpoints that work without signing in (login, register, reset password).
export const publicApi = axios.create({ baseURL, timeout: 30000 });

// For everything else. Only ever call it with relative paths: it adds the
// user's token, which must not reach another host.
export const api = axios.create({ baseURL, allowAbsoluteUrls: false, timeout: 30000 });

// The server waits for an AI model, or saves a plan of many days.
export const SLOW_REQUEST = { timeout: 120000 };

let refreshing = null;

async function requestNewTokens(session) {
    try {
        const { data } = await publicApi.post('/api/token/refresh', {
            AccessToken: session.accessToken,
            RefreshToken: session.refreshToken,
        });
        const tokens = data?.Value ?? data;
        if (!tokens?.Token || !tokens?.RefreshToken) {
            throw new Error('Invalid refresh response');
        }
        // The user may have signed out, or into another account, meanwhile.
        if (getSession() !== session) {
            throw new Error('Session changed');
        }
        await startSession({
            ...session,
            accessToken: tokens.Token,
            refreshToken: tokens.RefreshToken,
        });
        return tokens.Token;
    } catch (err) {
        // The API answers 500 for a rejected refresh token. Being offline or a
        // gateway error (502-504) must not sign the user out.
        const rejected = [400, 401, 403, 500].includes(err.response?.status);
        if (rejected && getSession() === session) {
            await endSession();
        }
        throw err;
    }
}

// Refresh tokens are single use, so parallel requests must share one refresh.
function refreshAccessToken(session) {
    if (!refreshing) {
        refreshing = requestNewTokens(session).finally(() => {
            refreshing = null;
        });
    }
    return refreshing;
}

api.interceptors.request.use(async (config) => {
    const session = getSession();
    if (!session) {
        throw new axios.CanceledError('Not signed in');
    }
    const token = isAccessTokenExpired(session.accessToken)
        ? await refreshAccessToken(session)
        : session.accessToken;
    config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(undefined, async (error) => {
    const { config, response } = error;
    const session = getSession();
    if (response?.status !== 401 || !config || config.retried || !session) {
        throw error;
    }
    // Another request may already have refreshed since this one was sent.
    if (config.headers.Authorization === `Bearer ${session.accessToken}`) {
        await refreshAccessToken(session);
    }
    return api.request({ ...config, retried: true });
});

const REVOKE_TIMEOUT = 3000;

// Signs out here and on the server, so the refresh token cannot be used again.
// Being offline must not keep the user signed in, so the server gets a few seconds.
export async function signOut() {
    let timer;
    const revoked = api.post('/api/token/revoke').catch(() => {});
    const timeout = new Promise(resolve => {
        timer = setTimeout(resolve, REVOKE_TIMEOUT);
    });
    await Promise.race([revoked, timeout]);
    clearTimeout(timer);
    await endSession();
}
