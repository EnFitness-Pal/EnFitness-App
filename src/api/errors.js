// The reason the API gives for rejecting a request, or the fallback.
export function apiErrorMessage(err, fallback) {
    if (err?.userMessage) {
        return err.userMessage;
    }
    if (!err?.response) {
        return 'Could not reach the server. Please check your connection and try again.';
    }
    const { data, status } = err.response;
    const reason = data?.detail || data?.Detail;
    if (status === 429) {
        // With a reason the turns of today are used up, without one these were
        // too many requests at once.
        return reason || 'Too many attempts. Please try again in a minute.';
    }
    return reason || fallback;
}

// An error with a message of our own to show.
export const userError = (message) => Object.assign(new Error(message), { userMessage: message });

// The API answers 404 for an empty list, also for a page after the last one.
export const emptyIfNotFound = (err) => {
    if (err?.response?.status === 404) {
        return { data: null };
    }
    throw err;
};
