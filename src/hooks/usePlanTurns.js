import { useCallback, useContext, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getCount } from '../api/Plan';
import { AuthContext } from '../context/AuthContext';
import { AxiosContext } from '../context/AxiosContext';

// The same limits as the API, per day.
const FREE_TURNS = 2;
const PREMIUM_TURNS = 10;

// How many plans the user may still generate today, or null while unknown.
// counter is 'WorkoutCount' or 'MealPlanCount'.
export default function usePlanTurns(counter) {
    const { userID } = useContext(AuthContext);
    const { person } = useContext(AxiosContext);
    const [used, setUsed] = useState(null);

    useFocusEffect(useCallback(() => {
        getCount(userID)
            .then(({ data }) => setUsed(data?.[counter] ?? null))
            .catch((err) => console.log('Could not load the turns:', err.message));
    }, [userID, counter]));

    if (used === null || !person) {
        return null;
    }
    return Math.max(0, (person.IsPremium ? PREMIUM_TURNS : FREE_TURNS) - used);
}
