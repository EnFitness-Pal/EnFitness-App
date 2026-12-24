import { StyleSheet, Text } from 'react-native';
import React from 'react';
import { apiErrorMessage } from '../../api/errors';
import { colors, heightScreen, widthScreen } from '../../utility';

// Tells why a list has no rows: it is empty, or it could not be loaded.
const ListMessage = ({ loading, error, text }) => loading ? null : (
    <Text style={styles.text}>
        {error ? apiErrorMessage(error, 'Something went wrong. Please try again.') : text}
    </Text>
);

export default ListMessage;

const styles = StyleSheet.create({
    text: {
        marginTop: heightScreen * 0.03,
        marginHorizontal: widthScreen * 0.05,
        alignSelf: 'center',
        textAlign: 'center',
        fontSize: 16,
        fontFamily: 'Poppins',
        fontWeight: '600',
        color: colors.GRAYLIGHT,
    },
});
