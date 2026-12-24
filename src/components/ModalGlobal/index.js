import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import ReactNativeModal from 'react-native-modal'
import { colors, heightScreen, widthScreen } from '../../utility'
import AnimatedLottieView from 'lottie-react-native'
import Button from '../Button'

const LOTTIES = {
    ask: require('../../assets/lottie/sure-person.json'),
    loading: require('../../assets/lottie/97930-loading.json'),
    success: require('../../assets/lottie/successplan.json'),
};

// Asks to confirm something, shows that it is being done, and then that it is
// done. type is 'ask', 'loading' or 'success'.
const ModalGlobal = ({ isVisible, type, question, doneText, onConfirm, onCancel, onDone }) => {
  const text = { ask: question, success: doneText }[type];
  return (
    <ReactNativeModal
        isVisible={isVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
    >
    <View style = {styles.container}>
        <View>
            {text? <Text style={styles.title}>{text}</Text> :null}
            <AnimatedLottieView
                key={type}
                loop={type === 'loading'}
                source={LOTTIES[type]}
                autoPlay
                style={[styles.lottie, styles[type]]}
            />
            {type === 'success' ? <Button
                title = {'Back to continue'}
                stylesContainer = {styles.button}
                stylesTitle={styles.titleButton}
                onPress = {onDone}
            />: type === 'ask'?<View style = {styles.buttons}>
            <Button
                title = {'Yes, sure!'}
                stylesContainer = {[styles.button, styles.confirm]}
                stylesTitle={styles.titleButton}
                onPress = {onConfirm}
            />
            <Button
                title = {'Cancel'}
                stylesContainer = {[styles.button, styles.cancel]}
                stylesTitle={styles.titleButton}
                onPress = {onCancel}
            />
            </View>: null
            }
        </View>
    </View>
    </ReactNativeModal>
  )
}

export default ModalGlobal

const styles = StyleSheet.create({
    container: {
        width: widthScreen * 0.8,
        height: heightScreen * 0.42,
        alignSelf: 'center',
        alignItems: 'center',
        backgroundColor: colors.BG,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: {
        width: 0,
        height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    title: {
        width: widthScreen * 0.7,
        fontSize: 20,
        color: colors.WHITE,
        textAlign: 'center',
        alignSelf:'center',
        fontWeight: 'bold',
        fontFamily: 'Poppins',
        marginTop: heightScreen * 0.05
    },
    button: {
        width: widthScreen * 0.65,
        height: heightScreen * 0.055,
        bottom:heightScreen * 0.13
    },
    titleButton: {
        fontSize: 20,
        fontWeight:'700'
    },
    lottie: {
        width: widthScreen * 0.75,
        height: widthScreen * 0.75,
        alignSelf: 'center',
        bottom: 20,
    },
    ask: {
        width: widthScreen * 0.5,
        height: heightScreen * 0.22,
        marginTop: heightScreen * 0.017,
    },
    loading: {
        width: widthScreen * 0.22,
        height: heightScreen * 0.1,
        marginTop: heightScreen * 0.07,
    },
    buttons: {
        flexDirection: 'row',
        marginHorizontal: widthScreen * 0.03,
        justifyContent: 'space-between',
        marginTop: heightScreen * 0.1,
    },
    confirm: {
        width: widthScreen * 0.3,
        backgroundColor: '#55c63f',
    },
    cancel: {
        width: widthScreen * 0.3,
        backgroundColor: colors.BACK,
    },
})
