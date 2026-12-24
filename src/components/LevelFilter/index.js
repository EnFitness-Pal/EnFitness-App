import { StyleSheet, View } from 'react-native';
import React from 'react';
import { colors, heightScreen, widthScreen } from '../../utility';
import Button from '../Button';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const LevelFilter = ({ value, onChange, stylesContainer }) => (
    <View style={[styles.container, stylesContainer]}>
        {LEVELS.map((level) => (
            <Button
                key={level}
                title={level}
                stylesContainer={[styles.button, value === level && styles.selected]}
                stylesTitle={styles.title}
                onPress={() => onChange(level)}
            />
        ))}
    </View>
);

export default LevelFilter;

const styles = StyleSheet.create({
    container: {
        height: heightScreen * 0.035,
        width: widthScreen * 0.84,
        borderRadius: 32,
        flexDirection: 'row',
        alignSelf: 'center',
        backgroundColor: colors.GRAYDARK,
    },
    button: {
        width: widthScreen * 0.28,
        height: heightScreen * 0.035,
        backgroundColor: colors.GRAYDARK,
    },
    selected: {
        backgroundColor: colors.MAIN,
    },
    title: {
        color: colors.WHITE,
        fontSize: 13,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});
