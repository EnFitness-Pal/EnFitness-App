import { StyleSheet, Text } from 'react-native';
import React, { useState } from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Tooltip } from '@rneui/themed';
import { colors, heightScreen, widthScreen } from '../../utility';

const message = (turns) => {
    if (turns === null) {
        return 'Your turns could not be loaded yet';
    }
    return `You have ${turns} ${turns > 1 ? 'turns' : 'turn'}`;
};

// Shows how many plans the user may still generate today.
const TurnsTooltip = ({ turns }) => {
    const [open, setOpen] = useState(false);
    return (
        <Tooltip
            popover={<Text style={styles.text}>{message(turns)}</Text>}
            visible={open}
            onOpen={() => setOpen(true)}
            onClose={() => setOpen(false)}
            withOverlay={false}
            closeOnlyOnBackdropPress={true}
            backgroundColor={colors.SILVER}
            height={heightScreen * 0.04}
            width={widthScreen * 0.6}
        >
            <MaterialIcons
                name="notification-important"
                color={colors.MAIN}
                size={30}
                accessibilityLabel={message(turns)}
            />
        </Tooltip>
    );
};

export default TurnsTooltip;

const styles = StyleSheet.create({
    text: {
        color: colors.WHITE,
        fontWeight: '600',
    },
});
