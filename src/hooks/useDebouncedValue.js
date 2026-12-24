import { useEffect, useState } from 'react';

// The value once it has not changed for a while, so that typing does not send
// a request for every letter.
export default function useDebouncedValue(value, delay = 400) {
    const [settled, setSettled] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setSettled(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return settled;
}
