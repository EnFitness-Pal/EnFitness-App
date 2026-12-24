import React, { useCallback, useContext, useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ModalPre from '../components/Modal';
import { AuthContext } from '../context/AuthContext';
import { AxiosContext } from '../context/AxiosContext';

// Opens a workout, or offers Premium when the workout needs it. Render
// premiumModal somewhere on the screen.
export default function useOpenWorkout() {
    const navigation = useNavigation();
    const { userID } = useContext(AuthContext);
    const { person, getPersonStack } = useContext(AxiosContext);
    const [isVisible, setIsVisible] = useState(false);

    const openWorkout = useCallback((item) => {
        if (!item?.IsPremium || person?.IsPremium) {
            navigation.push('WorkoutDetail', { item });
        } else if (person) {
            setIsVisible(true);
        } else {
            getPersonStack(userID);
            Alert.alert('One moment', 'Your profile is still loading. Please try again.');
        }
    }, [navigation, person, getPersonStack, userID]);

    const premiumModal = (
        <ModalPre
            isVisible={isVisible}
            onPressButton={() => {
                setIsVisible(false);
                navigation.navigate('PremiumScreen');
            }}
            onPressIgnore={() => setIsVisible(false)}
        />
    );

    return { openWorkout, premiumModal };
}
