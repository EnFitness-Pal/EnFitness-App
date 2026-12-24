import { Alert, Keyboard, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useContext, useEffect, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import { limitError } from '../../utility/limits';
import { useSelector } from 'react-redux';
import ButtonBack from '../../components/ButtonBack';
import { Button } from '@rneui/themed';
import DropDownPicker from 'react-native-dropdown-picker';
import Input from '../../components/Input';
import { updatePerson } from '../../api/Person';
import { apiErrorMessage } from '../../api/errors';
import { AxiosContext } from '../../context/AxiosContext';
import { AuthContext } from '../../context/AuthContext';

// The values are the numbers of the API.
const ACTIVITY_LEVELS = [
  { label: 'Sedentary', value: 0 },
  { label: 'Lightly Active', value: 1 },
  { label: 'Moderately Active', value: 2 },
  { label: 'Very Active', value: 3 },
  { label: 'Extremely Active', value: 4 },
];
const WEIGHT_GOALS = [
  { label: 'Maintain Weight', value: 0 },
  { label: 'Cutting', value: 1 },
  { label: 'Bulking', value: 2 },
];
const MACRO_NUTRIENTS = [
  { label: 'Default', value: 0 },
  { label: 'Moderate Carbohydrates', value: 1 },
  { label: 'Lower Carbohydrates', value: 2 },
  { label: 'Higher Carbohydrates', value: 3 },
];

const inputsOf = (person) => ({
  height: String(person?.Height ?? ''),
  weight: String(person?.Weight ?? ''),
  age: String(person?.Age ?? ''),
  bodyFat: String(person?.BodyFat ?? ''),
});

const UpdateBMI = ({navigation}) => {
  const theme = useSelector(state => state.state.theme);
  const { person, getPersonStack } = useContext(AxiosContext);
  const { userID } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [openGW, setOpenGW] = useState(false);
  const [openM, setOpenM] = useState(false);
  const [errors, setErrors] = useState({});
  const [valueAc, setValueAc] = useState(person?.ActivityLevel ?? 0);
  const [valueWg, setValueWg] = useState(person?.WeightGoal ?? 0);
  const [valueM, setValueM] = useState(person?.MacroNutrients ?? 0);
  const [edit, setEdit] = useState(false);
  const [inputs, setInputs] = useState(() => inputsOf(person));

  useEffect(() => {
    if (!person) {
      getPersonStack(userID);
    }
  }, [person, getPersonStack, userID]);

  // The profile may arrive, or change, while this screen is open.
  useEffect(() => {
    if (person && !edit) {
      setInputs(inputsOf(person));
      setValueAc(person.ActivityLevel ?? 0);
      setValueWg(person.WeightGoal ?? 0);
      setValueM(person.MacroNutrients ?? 0);
    }
  }, [person, edit]);

  const closePickers = () => {
    setOpen(false);
    setOpenM(false);
    setOpenGW(false);
  };

  const handleEdit = () => {
    if (!person) {
      Alert.alert('One moment', 'Your profile is still loading. Please try again.');
      return;
    }
    closePickers();
    setErrors({});
    setEdit(!edit);
  };

  const handleOnchange = (text, input) => {
      setInputs(prevState => ({...prevState, [input]: text}));
  };
  const handleError = (error, input) => {
      setErrors(prevState => ({...prevState, [input]: error}));
  };

  const handleUpdate = async () => { 
    Keyboard.dismiss();
    closePickers();
    const nextErrors = Object.fromEntries(
      Object.entries(inputs).map(([field, value]) => [field, limitError(field, value)])
    );
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }
    setLoading(true);
    try {
      await updatePerson(userID, person, {
        Height: inputs.height,
        Weight: inputs.weight,
        Age: inputs.age,
        BodyFat: inputs.bodyFat,
        ActivityLevel: valueAc,
        WeightGoal: valueWg,
        MacroNutrients: valueM,
      });
      await getPersonStack(userID);
      setEdit(false);
      Alert.alert('BMI Updated!', 'Your BMI has been updated successfully.');
    } catch (err) {
      Alert.alert('Error!', apiErrorMessage(err, 'Something went wrong. Please try again later.'));
    } finally {
      setLoading(false);
    }
  }
  return (
    <SafeAreaView style={theme === 'dark' ? styles.container : styles.containerlight} >
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <View style = {styles.containerHeader}>
        <ButtonBack
          onPress={() => navigation.goBack()}
          name='chevron-back'
        />
        <Text style={{
          fontSize: 20,
          fontWeight: 'bold',
          color: theme === 'dark' ? colors.WHITE : colors.BG,
          alignSelf: 'center',
        }}>Update BMI</Text>
        <ButtonBack
          onPress={handleEdit}
          name='pencil'
          accessibilityLabel="Edit"
          styleButton={{backgroundColor: edit? colors.MAIN: colors.BACK}}
        />
      </View>
        <Input
          title={'Height (cm)'}
          value={inputs.height}
          keyboardType='numeric'
          onFocus={() => handleError(null,'height')}
          onChangeText={(text) => handleOnchange(text, 'height')}
          error={errors.height}
          stylesContainer={{ marginBottom:heightScreen * 0.025,alignSelf: 'center'}}
          stylesInput={{ color: theme === 'dark' ? colors.WHITE : colors.BG }}
          editable={edit}
        />
        <Input
          title={'Weight (kg)'}
          value={inputs.weight}
          keyboardType='numeric'
          onFocus={() => handleError(null,'weight')}
          onChangeText={(text) => handleOnchange(text, 'weight')}
          error={errors.weight}
          stylesContainer={{marginBottom: heightScreen * 0.02, alignSelf: 'center'}}
          stylesInput={{ color: theme === 'dark' ? colors.WHITE : colors.BG }}
          editable={edit}
          stylesErrorPointer={{marginTop:-5}}
          stylesErrorContainer={{marginTop:-5}}
        />
        <Input
          title={'Age'}
          value={inputs.age}
          keyboardType='numeric'
          onFocus={() => handleError(null,'age')}
          onChangeText={(text) => handleOnchange(text, 'age')}
          error={errors.age}
          stylesContainer={{marginBottom: heightScreen * 0.02, alignSelf: 'center'}}
          stylesInput={{ color: theme === 'dark' ? colors.WHITE : colors.BG }}
          editable={edit}
          stylesErrorPointer={{marginTop:0}}
          stylesErrorContainer={{marginTop:0}}
        />
        <Input
          title={'Body Fat (%)'}
          value={inputs.bodyFat}
          keyboardType='numeric'
          onFocus={() => handleError(null,'bodyFat')}
          onChangeText={(text) => handleOnchange(text, 'bodyFat')}
          error={errors.bodyFat}
          stylesContainer={{marginBottom: heightScreen * 0.02, alignSelf: 'center'}}
          stylesInput={{ color: theme === 'dark' ? colors.WHITE : colors.BG }}
          editable={edit}
          stylesErrorPointer={{marginTop:-5}}
          stylesErrorContainer={{marginTop:-5}}
        />
        <Text style={styles.titleAc}>Activity Level</Text>
        <DropDownPicker
          open={open}
          value={valueAc}
          items={ACTIVITY_LEVELS}
          listMode = "SCROLLVIEW"
          setOpen={setOpen}
          setValue={setValueAc}
          enableOnAndroid={true}
          dropDownDirection='TOP'
          style={[styles.dropdown, {backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE}]}
          containerStyle={{
            width: widthScreen * 0.85,
            alignSelf: 'center',
            height: heightScreen * 0.05,
            backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
          }}
          textStyle={{marginLeft:2,fontSize: 17, fontWeight:'bold' , color: theme === 'dark' ? colors.WHITE : colors.BG}}
          listItemContainerStyle={{
            borderRadius: 20,
            borderBottomWidth: 1,
            borderBottomColor: 'gray',
            width: widthScreen * 0.85,
          }}
          arrowIconStyle={{
            tintColor: theme === 'dark' ? colors.WHITE : colors.BG,
          }}
          dropDownContainerStyle={{
            marginTop: heightScreen * 0.002,
            backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
            borderColor: theme === 'dark' ? colors.WHITE : colors.BG,
            borderWidth: 0.5,
          }}
          disabled={!edit}
          theme={theme === 'dark' ? 'DARK' : 'LIGHT'}
        />
        <Text style={[styles.titleAc, {marginTop:heightScreen * 0.025}]}>Weight Goal</Text>
        <DropDownPicker
          open={openGW}
          value={valueWg}
          items={WEIGHT_GOALS}
          setOpen={setOpenGW}
          setValue={setValueWg}
          dropDownDirection='TOP'
          enableOnAndroid={true}
          style={[styles.dropdown, {backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE}]}
          containerStyle={{
            width: widthScreen * 0.85,
            alignSelf: 'center',
            height: heightScreen * 0.05,
            backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
          }}
          textStyle={{marginLeft:2,fontSize: 17, fontWeight:'bold' , color: theme === 'dark' ? colors.WHITE : colors.BG}}
          listItemContainerStyle={{
            borderRadius: 20,
            borderBottomWidth: 1,
            borderBottomColor: 'gray',
            width: widthScreen * 0.85,
          }}
          arrowIconStyle={{
            tintColor: theme === 'dark' ? colors.WHITE : colors.BG,
          }}
          dropDownContainerStyle={{
            marginTop: heightScreen * 0.002,
            backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
            borderColor: theme === 'dark' ? colors.WHITE : colors.BG,
            borderWidth: 0.5,
          }}
          disabled={!edit}
          listMode = "SCROLLVIEW"
          theme={theme === 'dark' ? 'DARK' : 'LIGHT'}
        />
        <Text style={[styles.titleAc, {marginTop:heightScreen * 0.025}]}>Macro Nutrients</Text>
        <DropDownPicker
          open={openM}
          value={valueM}
          items={MACRO_NUTRIENTS}
          setOpen={setOpenM}
          setValue={setValueM}
          enableOnAndroid={true}
          style={[styles.dropdown, {backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE}]}
          containerStyle={{
            width: widthScreen * 0.85,
            alignSelf: 'center',
            height: heightScreen * 0.05,
            backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
          }}
          textStyle={{marginLeft:2,fontSize: 17, fontWeight:'bold' , color: theme === 'dark' ? colors.WHITE : colors.BG}}
          listItemContainerStyle={{
            borderRadius: 20,
            borderBottomWidth: 1,
            borderBottomColor: 'gray',
            width: widthScreen * 0.85,
          }}
          arrowIconStyle={{
            tintColor: theme === 'dark' ? colors.WHITE : colors.BG,
          }}
          dropDownContainerStyle={{
            marginTop: heightScreen * 0.002,
            backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
            borderColor: theme === 'dark' ? colors.WHITE : colors.BG,
            borderWidth: 0.5,
          }}
          disabled={!edit}
          listMode = "SCROLLVIEW"
          theme={theme === 'dark' ? 'DARK' : 'LIGHT'}
        />
        {edit?<Button
          title={'Update'}
          loading={loading}
          buttonStyle={{
            backgroundColor: colors.MAIN,
            height: heightScreen * 0.055,
            width: widthScreen * 0.8,
            alignSelf: 'center',
            borderRadius: 20,
            marginTop: heightScreen * 0.03,
          }}
          titleStyle={{
            fontSize: 20,
            fontWeight: 'bold',
          }}
          onPress={handleUpdate}
        />:null}
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export default UpdateBMI

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:colors.BG
  },
  containerlight: {
    flex: 1,
    backgroundColor: colors.WHITE,
  },
  containerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: widthScreen * 0.05,
    marginBottom: heightScreen * 0.03,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    paddingBottom: heightScreen * 0.04,
  },
  titleAc: {
    fontWeight: 'bold',
    fontSize: 11,
    paddingLeft: widthScreen *0.02,
    marginVertical: heightScreen * 0.005,
    color: colors.MAIN,
    marginLeft: widthScreen * 0.085,
  },
  dropdown: {
    width: widthScreen * 0.85,
    alignSelf: 'center',
    borderWidth: 0,
    borderBottomWidth: 0.5,
    borderBottomColor: 'gray',
  },
})
