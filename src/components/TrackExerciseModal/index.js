import { Alert, Keyboard, StyleSheet, Text, View } from 'react-native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import Modal from 'react-native-modal';
import { addTrackingPoint, trackingExercise } from '../../api/Tracking';
import { apiErrorMessage } from '../../api/errors';
import { AuthContext } from '../../context/AuthContext';
import { colors, heightScreen, regexMin, widthScreen } from '../../utility';
import Button from '../Button';
import Input from '../Input';
import ModalRanking from '../ModalRanking';

// iOS cannot show a modal while another one is still closing.
const RANK_DELAY = 1000;

// Asks for how many minutes the user did an exercise and tracks it.
// getCalories(minutes) gives the calories per minute, and may be async.
// Children are extra inputs, and large makes room for them.
const TrackExerciseModal = ({ isVisible, name, getCalories, onClose, large, children }) => {
    const { userID } = useContext(AuthContext);
    const [step, setStep] = useState('input');
    const [minutes, setMinutes] = useState('');
    const [error, setError] = useState(null);
    const [rank, setRank] = useState(null);
    const [isRankVisible, setIsRankVisible] = useState(false);
    const rankTimer = useRef();

    useEffect(() => () => clearTimeout(rankTimer.current), []);

    useEffect(() => {
        if (isVisible) {
            setStep('input');
            setMinutes('');
            setError(null);
        }
    }, [isVisible]);

    const track = async () => {
        Keyboard.dismiss();
        if (!regexMin.test(minutes)) {
            setError(minutes ? 'Please enter a valid minutes' : 'Please enter minutes');
            return;
        }
        setStep('saving');
        try {
            const calories = await getCalories(Number(minutes));
            await trackingExercise(userID, name, Math.ceil(calories), Number(minutes));
        } catch (err) {
            setStep('input');
            Alert.alert('Something went wrong', apiErrorMessage(err, 'Your exercise was not tracked. Please try again.'));
            return;
        }
        const newRank = await addTrackingPoint(userID);
        setStep('success');
        if (newRank) {
            setRank(newRank);
            onClose();
            rankTimer.current = setTimeout(() => setIsRankVisible(true), RANK_DELAY);
        }
    };

    const renderStep = () => {
        if (step === 'saving') {
            return (
                <AnimatedLottieView
                    source={require('../../assets/lottie/97930-loading.json')}
                    autoPlay
                    loop
                    style={styles.loading}
                />
            );
        }
        if (step === 'success') {
            return (
                <View>
                    <Text style={[styles.title, large && styles.titleLarge]}>Tracking Successful!</Text>
                    <AnimatedLottieView
                        source={require('../../assets/lottie/91001-success.json')}
                        autoPlay
                        loop={false}
                        duration={900}
                        style={[styles.success, large && styles.successLarge]}
                    />
                    <Button
                        title="Continue Tracking"
                        stylesContainer={[styles.button, styles.buttonSuccess, large && styles.buttonSuccessLarge]}
                        onPress={onClose}
                    />
                </View>
            );
        }
        return (
            <View>
                <Button
                    title="X"
                    accessibilityLabel="Close"
                    stylesContainer={styles.close}
                    onPress={onClose}
                />
                <Text style={[styles.title, large && styles.titleLarge]}>Enter the number of minutes.</Text>
                <View style={styles.inputs}>
                    <Input
                        placeholder="Minutes"
                        placeholderTextColor={colors.GRAYLIGHT}
                        keyboardType="numeric"
                        onChangeText={setMinutes}
                        value={minutes}
                        error={error}
                        onFocus={() => setError(null)}
                        stylesContainer={[styles.input, large && styles.inputLarge]}
                    />
                    {children}
                </View>
                <Button
                    title="Tracking"
                    stylesContainer={[styles.button, large && styles.buttonLarge]}
                    onPress={track}
                />
            </View>
        );
    };

    return (
        <>
            <Modal
                animationIn="zoomIn"
                animationOut="zoomOut"
                animationInTiming={800}
                isVisible={isVisible}>
                <View style={[styles.modal, large && styles.modalLarge]}>{renderStep()}</View>
            </Modal>
            <ModalRanking
                isVisible={isRankVisible}
                onPressButton={() => setIsRankVisible(false)}
                item={rank}
            />
        </>
    );
};

export default TrackExerciseModal;

const styles = StyleSheet.create({
    modal: {
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.BG,
        width: widthScreen * 0.7,
        height: heightScreen * 0.3,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    modalLarge: {
        width: widthScreen * 0.8,
        height: heightScreen * 0.4,
    },
    loading: {
        width: 50,
        height: 50,
        alignSelf: 'center',
    },
    success: {
        width: 80,
        height: 80,
        marginVertical: heightScreen * 0.01,
        alignSelf: 'center',
    },
    successLarge: {
        width: 100,
        height: 100,
    },
    close: {
        width: widthScreen * 0.1,
        height: widthScreen * 0.1,
        backgroundColor: colors.BG,
        borderRadius: 20,
        alignSelf: 'flex-end',
    },
    title: {
        marginTop: heightScreen * 0.02,
        fontSize: 16,
        fontFamily: 'Poppins-Bold',
        fontWeight: 'bold',
        alignSelf: 'center',
        color: colors.MAIN,
    },
    titleLarge: {
        fontSize: 20,
    },
    // Lets a dropdown in the children open over the button.
    inputs: {
        zIndex: 1,
    },
    input: {
        width: widthScreen * 0.4,
        alignSelf: 'center',
    },
    inputLarge: {
        marginBottom: heightScreen * 0.02,
    },
    button: {
        width: widthScreen * 0.3,
        height: heightScreen * 0.05,
        backgroundColor: colors.MAIN,
        borderRadius: 20,
        marginVertical: heightScreen * 0.03,
    },
    buttonLarge: {
        marginVertical: heightScreen * 0.05,
    },
    buttonSuccess: {
        width: widthScreen * 0.5,
    },
    buttonSuccessLarge: {
        width: widthScreen * 0.6,
        marginVertical: heightScreen * 0.04,
    },
});
