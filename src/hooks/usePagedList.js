import { useCallback, useEffect, useRef, useState } from 'react';

// A list that is loaded page by page. load(page) resolves to
// { Data, TotalPages }. The list starts over when load changes, so wrap it in
// useCallback.
export default function usePagedList(load) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const state = useRef({ request: 0, page: 0, hasMore: false, busy: false }).current;

    const fetchPage = useCallback(async (page, clearOnError) => {
        const request = ++state.request;
        state.busy = true;
        setLoading(true);
        try {
            const { Data, TotalPages } = await load(page);
            // An answer to an older search must not replace a newer one.
            if (request !== state.request) {
                return;
            }
            state.page = page;
            state.hasMore = page < TotalPages;
            setError(null);
            setItems((previous) => {
                if (page === 1) {
                    return Data;
                }
                // Rows move to the next page when somebody adds one meanwhile.
                const known = new Set(previous.map(({ Id }) => Id));
                return [...previous, ...Data.filter(({ Id }) => !known.has(Id))];
            });
        } catch (err) {
            if (request === state.request) {
                setError(err);
                // Or the end of the list would ask again and again.
                state.hasMore = false;
                if (clearOnError) {
                    setItems([]);
                }
            }
        } finally {
            if (request === state.request) {
                state.busy = false;
                setLoading(false);
            }
        }
    }, [load, state]);

    useEffect(() => {
        fetchPage(1, true);
        return () => {
            state.request += 1;
        };
    }, [fetchPage, state]);

    const reload = useCallback(async () => {
        setRefreshing(true);
        await fetchPage(1);
        setRefreshing(false);
    }, [fetchPage]);

    const loadMore = useCallback(() => {
        if (!state.busy && state.hasMore) {
            fetchPage(state.page + 1);
        }
    }, [fetchPage, state]);

    return { items, setItems, loading, refreshing, error, reload, loadMore };
}
