// The reason the API gives for rejecting a request, or the fallback.
export function apiErrorMessage(err, fallback) {
    if (!err?.response) {
        return 'Could not reach the server. Please check your connection and try again.';
    }
    if (err.response.status === 429) {
        return 'Too many attempts. Please try again in a minute.';
    }
    const { data } = err.response;
    return data?.detail || data?.Detail || fallback;
}
