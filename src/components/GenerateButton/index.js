import { Alert, StyleSheet } from 'react-native';
import React, { useContext, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { AxiosContext } from '../../context/AxiosContext';
import { colors, heightScreen, widthScreen } from '../../utility';
import Button from '../Button';
import ModalPre from '../Modal';

// Generates a plan. Without turns left it offers Premium, or asks somebody who
// has Premium already to wait. Unknown turns do not block: the API counts too.
const GenerateButton = ({ title, turns, onPress, stylesContainer }) => {
    const navigation = useNavigation();
    const { person } = useContext(AxiosContext);
    const [isVisible, setIsVisible] = useState(false);

    if (turns === 0 && !person?.IsPremium) {
        return (
            <>
                <Button
                    icon="rocket1"
                    stylesIcon={styles.icon}
                    title="Upgrade plan to continue"
                    stylesContainer={[styles.upgrade, stylesContainer]}
                    stylesTitle={styles.titleUpgrade}
                    onPress={() => setIsVisible(true)}
                />
                <ModalPre
                    isVisible={isVisible}
                    onPressButton={() => {
                        setIsVisible(false);
                        navigation.navigate('PremiumScreen');
                    }}
                    onPressIgnore={() => setIsVisible(false)}
                />
            </>
        );
    }
    return (
        <Button
            title={title}
            stylesContainer={[styles.generate, stylesContainer]}
            onPress={turns === 0
                ? () => Alert.alert('No turns left', 'You have used all your turns for today. Please come back tomorrow.')
                : onPress}
        />
    );
};

export default GenerateButton;

const styles = StyleSheet.create({
    generate: {
        backgroundColor: colors.MAIN,
        width: widthScreen * 0.6,
        height: heightScreen * 0.05,
        alignSelf: 'center',
    },
    upgrade: {
        backgroundColor: colors.SILVER,
        width: widthScreen * 0.8,
        height: heightScreen * 0.05,
        alignSelf: 'center',
    },
    icon: {
        fontSize: 20,
        color: colors.MAIN,
    },
    titleUpgrade: {
        fontSize: 16,
    },
});
