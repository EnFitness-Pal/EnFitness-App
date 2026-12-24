import { Alert, Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native'
import React, { useState } from 'react'
import { colors, regexEmail, regexPassword, PASSWORD_RULE, widthScreen } from '../../utility'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { useNavigation } from '@react-navigation/native'
import { apiErrorMessage } from '../../api/errors'
import { signUp } from '../../api/Auth/SignUp'

const SignUpScreen = ({ data }) => {
    const navigation = useNavigation();
    const [errors, setErrors] = useState({});
    const [inputs, setInputs] = useState({
        name: '',
        email: '',
        password: '',
        passwordAgain: '',
    });
    const handleOnchange = (text, input) => {
        setInputs(prevState => ({...prevState, [input]: text}));
    };
    const handleError = (error, input) => {
        setErrors(prevState => ({...prevState, [input]: error}));
    };
    const [loading, setLoading] = useState(false);

    const handleSignUp = () => {
        Keyboard.dismiss();
        let isValid = true;
        if (!inputs.email) {
            handleError('Email is a required field.', 'email');
            isValid = false;
        } else if (!inputs.email.match(regexEmail)) {
            handleError('Email must be a valid email.', 'email');
            isValid = false;
        }

        if (!inputs.name) {
            handleError('Name is a required field.', 'name');
            isValid = false;
        } else if(inputs.name.length < 3) {
            handleError('Name must be at least 3 characters.', 'name');
            isValid = false;
        }

        if (!inputs.password) {
            handleError('Password is a required field.', 'password');
            isValid = false;
        } else if (!inputs.password.match(regexPassword)) {
            handleError(PASSWORD_RULE, 'password');
            isValid = false;
        }

        if (!inputs.passwordAgain) {
            handleError('Re-Password is a required field.', 'passwordAgain');
            isValid = false;
        } else if (inputs.passwordAgain !== inputs.password){
            handleError('Password confirmation must match password.', 'passwordAgain');
            isValid = false;
        }
        if (isValid) {
            setLoading(true);
            signUp(
                inputs.name,
                data?.age,
                data?.gender === 'male',
                data?.height,
                data?.weight,
                data?.BF,
                data?.baseline,
                data?.GW,
                data?.MN,
                inputs.email,
                inputs.password,
            ).then(() => {
                Alert.alert('Almost there!', 'We sent you an email. Please open the link in it to confirm your address, then sign in.');
                navigation.replace('Loging')
            })
            .catch(err => {
                Alert.alert('Register Error', apiErrorMessage(err, 'Try register again.'));
            })
            .finally(() => setLoading(false));
        }
    }

  return (
    <KeyboardAvoidingView style = {styles.container} behavior="padding">
    <ScrollView >
    <Input
        title="Full name"
        placeholder="Enter your full name"
        onFocus={() => handleError(null, 'name')}
        placeholderTextColor={colors.GRAYDARK}
        onChangeText={(text) => handleOnchange(text, 'name')}
        onSubmitEditing={Keyboard.dismiss}
        error={errors.name}
    />
    <Input
        title="Email"
        placeholder="Enter your email"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        placeholderTextColor={colors.GRAYDARK}
        onFocus={() => handleError(null, 'email')}
        onChangeText={(text) => handleOnchange(text, 'email')}
        onSubmitEditing={Keyboard.dismiss}
        error={errors.email}
    />
    <Input
        title="Password"
        secureTextEntry
        placeholder="Enter your password"
        placeholderTextColor={colors.GRAYDARK}
        onFocus={() => handleError(null, 'password')}
        onChangeText={(text) => handleOnchange(text, 'password')}
        onSubmitEditing={Keyboard.dismiss}
        error={errors.password}
    />
    <Input
        title="Password again"
        secureTextEntry
        placeholder="Enter your password"
        placeholderTextColor={colors.GRAYDARK}
        onFocus={() => handleError(null, 'passwordAgain')}
        onChangeText={(text) => handleOnchange(text, 'passwordAgain')}
        onSubmitEditing={Keyboard.dismiss}
        error={errors.passwordAgain}
    />
    <View style = {styles.button}>
        <Button
            title={loading ? 'Please wait' : 'Sign up'}
            disabled={loading}
            stylesContainer={{width:widthScreen*0.3, marginLeft:widthScreen * 0.5}}
            onPress={handleSignUp}
        />
    </View>              
    </ScrollView>

    </KeyboardAvoidingView>
  )
}

export default SignUpScreen

const styles = StyleSheet.create({
    container:{
        flex:1,
        backgroundColor: colors.BG,
        alignItems: 'center',
        justifyContent: 'center',
    },
    button: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
})
