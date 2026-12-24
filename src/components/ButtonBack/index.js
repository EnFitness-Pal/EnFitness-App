import { StyleSheet, TouchableOpacity } from 'react-native'
import React from 'react'
import Ionicons from 'react-native-vector-icons/Ionicons'
import { colors, heightScreen, widthScreen } from '../../utility'

const ButtonBack = ({
    styleButton,
    onPress,
    name,
    accessibilityLabel = 'Back',
}) => {
  return (
    <TouchableOpacity
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          style = {[styles.container, styleButton]}
      >
          <Ionicons name={name} size={24} color={colors.WHITE} />
    </TouchableOpacity>
  )
}

export default ButtonBack

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.BACK,
        height: heightScreen * 0.0554,
        width: widthScreen * 0.12,
        borderRadius: 30
    }
})