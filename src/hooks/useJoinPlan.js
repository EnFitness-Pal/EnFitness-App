import React, { useContext, useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ModalGlobal from '../components/ModalGlobal';
import { apiErrorMessage } from '../api/errors';
import { AuthContext } from '../context/AuthContext';

// Starts a plan, and asks first when that replaces the current one. Render
// joinModal somewhere on the screen.
export default function useJoinPlan({ checkPlan, deletePlan, createPlan }) {
    const navigation = useNavigation();
    const { userID } = useContext(AuthContext);
    const [isVisible, setIsVisible] = useState(false);
    const [type, setType] = useState('loading');

    const fail = (err, message) => {
        setIsVisible(false);
        Alert.alert('Something went wrong', `${apiErrorMessage(err, 'Please try again.')}\n\n${message}`);
    };

    const join = async () => {
        setType('loading');
        setIsVisible(true);
        try {
            const { data: hasPlan } = await checkPlan(userID);
            if (hasPlan) {
                setType('ask');
                return;
            }
            await createPlan(userID);
            setType('success');
        } catch (err) {
            fail(err, 'You have not joined this plan yet.');
        }
    };

    // The API keeps one plan per person, so the old one has to go first.
    const replace = async () => {
        setType('loading');
        try {
            await deletePlan(userID);
        } catch (err) {
            // Already removed is fine.
            if (err.response?.status !== 404) {
                fail(err, 'You still have your current plan.');
                return;
            }
        }
        try {
            await createPlan(userID);
            setType('success');
        } catch (err) {
            fail(err, 'Your old plan was removed, but this one could not be saved. Join it again to retry.');
        }
    };

    const joinModal = (
        <ModalGlobal
            isVisible={isVisible}
            type={type}
            question="Do you want to leave your current plan?"
            doneText="Amazing! You've joined this plan. Just do it!!!"
            onConfirm={replace}
            onCancel={() => setIsVisible(false)}
            onDone={() => {
                setIsVisible(false);
                navigation.goBack();
            }}
        />
    );

    return { join, joinModal };
}
