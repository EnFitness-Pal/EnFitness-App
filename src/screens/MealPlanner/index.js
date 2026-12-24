import { Alert, FlatList, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useContext, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import ButtonBack from '../../components/ButtonBack'
import FastImage from 'react-native-fast-image'
import Input from '../../components/Input'
import Button from '../../components/Button'
import GenerateButton from '../../components/GenerateButton'
import TurnsTooltip from '../../components/TurnsTooltip'
import { AxiosContext } from '../../context/AxiosContext'
import DropDownPicker from 'react-native-dropdown-picker'
import { useSelector } from 'react-redux'
import { createMealPlan } from '../../api/Recipes'
import { apiErrorMessage } from '../../api/errors'
import ReactNativeModal from 'react-native-modal'
import AnimatedLottieView from 'lottie-react-native'
import { AuthContext } from '../../context/AuthContext'
import { TriggerCountMeal } from '../../api/Auth/SignIn'
import usePlanTurns from '../../hooks/usePlanTurns'

const DIETS = [
  { label: 'No Diet', value: 'nodiet' },
  { label: 'Lacto Vegetarian', value: 'lactovegetarian' },
  { label: 'Ovo Vegetarian', value: 'ovovegetarian' },
  { label: 'Paleo', value: 'paleo' },
  { label: 'Primal', value: 'primal' },
  { label: 'Pescetarian', value: 'pescetarian' },
  { label: 'Vegan', value: 'vegan' },
  { label: 'Vegetarian', value: 'vegetarian' },
  { label: 'Ketogenic', value: 'ketogenic' },
  { label: 'Whole 30', value: 'whole30' },
];

const DEFAULT_CALORIES = 2000;

const MealPlanner = ({navigation}) => {
  const { person } = useContext(AxiosContext)
  const { userID } = useContext(AuthContext)
  const turns = usePlanTurns('MealPlanCount');
  // 'current' stands for the calories of the user's own profile
  const [target, setTarget] = useState('current');
  const [dataDatePress, setDataDatePress] = useState('day');
  const [isVisible, setIsVisible] = useState(false);
  const theme = useSelector(state => state.state.theme);
  const [exclude, setExclude] = useState('')
  const [value, setValue] = useState("nodiet");
  const [open, setOpen] = useState(false);
  const data = [
    {type: 500, name: '500'},
    {type: 1000, name: '1000'},
    {type: 2000, name: '2000'},
    {type: 2500, name: '2500'},
    {type: 'current', name: 'Current'},
  ];
  const dataDate = [
    {type: 'day', name: 'A Day'},
    {type: 'week', name: 'A Week'},
  ]

  const handleCreate = async () => {
    setIsVisible(true);
    try {
      const calories = target === 'current' ? Math.floor(person?.DailyCalories || DEFAULT_CALORIES) : target;
      const { data: plan } = await createMealPlan(dataDatePress, calories, value, exclude);
      // The plan is there already, so failing to count it is no reason to hide it.
      await TriggerCountMeal(userID).catch((err) => console.log('Could not count the plan:', err.message));
      navigation.push('MealPlanDetail', { item: plan, dataDatePress });
    } catch (err) {
      Alert.alert('Something went wrong', apiErrorMessage(err, 'Your plan could not be created. Please try again.'));
    } finally {
      setIsVisible(false);
    }
  }

  const renderItemCalories = ({item}) => {
    return (
      <View style = {{marginLeft: widthScreen * 0.03, marginTop:heightScreen * 0.02}}>
      <Button
          title={item?.name}
          stylesContainer={{
            width:widthScreen * 0.15, 
            height: heightScreen * 0.05, 
            backgroundColor:target === item?.type? colors.MAIN:colors.BG,
            borderRadius:10, 
            borderWidth:target === item?.type ? 0:1,
            borderColor:target === item?.type? null :colors.SILVER
          }}
          stylesTitle={{color: colors.WHITE, fontSize: 13, fontWeight: 'bold', textAlign: 'center'}}
          onPress = {()=> {
            setTarget(item?.type)
          }}
      /> 
      </View>
    )
  }

  const renderItemDate = ({item}) => {
    return (
      <View style = {{marginLeft: widthScreen * 0.03, marginTop:heightScreen * 0.02}}>
      <Button
          title={item?.name}
          stylesContainer={{
            width:widthScreen * 0.43, 
            height: heightScreen * 0.05, 
            backgroundColor:dataDatePress === item?.type? colors.MAIN:colors.BG, 
            borderRadius:10, 
            borderWidth:dataDatePress === item?.type ? 0:1,
            borderColor:dataDatePress === item?.type? null :colors.SILVER
          }}
          stylesTitle={{color: colors.WHITE, fontSize: 16, fontWeight: 'bold', textAlign: 'center'}}
          onPress = {()=> {
            setDataDatePress(item?.type)
          }}
      /> 
      </View>
    )
  }

  return (
    <SafeAreaView style = {styles.container}>
      <View style = {styles.containerHeader}>
          <ButtonBack
              name='chevron-back'
              size={28}
              onPress={() => navigation.goBack()}
          />
          <Text style = {{fontSize: 18, fontWeight: 'bold', color: colors.WHITE, alignSelf:'center'}}>Create your meal plan</Text>
          <TurnsTooltip turns={turns} />
      </View>
      <View style = {styles.seperator}/>
      <ScrollView>
      <View style = {{flexDirection:'row'}}>
        <FastImage
                source={require('../../assets/images/calories.png')}
                  style={{
                    width: widthScreen * 0.08,
                    height: widthScreen * 0.08,
                    marginTop: heightScreen * 0.031,
                    marginLeft: widthScreen * 0.04
                  }}
            />
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                fontFamily: 'Poppins',
                marginTop: heightScreen * 0.038,
                marginLeft: widthScreen * 0.04,
                color: colors.WHITE
            }}>Target calories</Text>
        </View>
      <FlatList
        data={data}
        horizontal
        renderItem={renderItemCalories}
        style={{ alignSelf: 'center',}}
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
      />
      <View style = {{flexDirection:'row'}}>
        <FastImage
                source={require('../../assets/images/diet.png')}
                  style={{
                    width: widthScreen * 0.08,
                    height: widthScreen * 0.08,
                    marginTop: heightScreen * 0.04,
                    marginLeft: widthScreen * 0.04
                  }}
            />
              <Text style={{
                fontSize: 17,
                fontWeight: '600',
                fontFamily: 'Poppins',
                marginTop: heightScreen * 0.046,
                marginLeft: widthScreen * 0.04,
                color: colors.WHITE
            }}>Diet</Text>
        </View>
        <DropDownPicker
                open={open}
                value={value}
                items={DIETS}
                setOpen={setOpen}
                setValue={setValue}
                enableOnAndroid={true}
                  style={[styles.dropdown, {
                      backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
                      borderColor: open? colors.MAIN:"gray",
                  }]}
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
                    borderBottomColor:'gray',
                    width: widthScreen * 0.85,
                }}
                arrowIconStyle={{
                    tintColor: theme === 'dark' ? colors.WHITE : colors.BG,
                }}
                dropDownContainerStyle={{
                    marginTop: heightScreen * 0.02,
                    backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
                    borderColor: theme === 'dark' ? colors.WHITE : colors.BG,
                    borderWidth: 0.5,
                }}
                theme={theme === 'dark' ? 'DARK' : 'LIGHT'}
                listMode='SCROLLVIEW'
            />
      <View style = {{flexDirection:'row'}}>
        <FastImage
                source={require('../../assets/images/exclude.png')}
                  style={{
                    width: widthScreen * 0.07,
                    height: widthScreen * 0.07,
                    marginTop: heightScreen * 0.063,
                    marginLeft: widthScreen * 0.04
                  }}
            />
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                fontFamily: 'Poppins',
                marginTop: heightScreen * 0.066,
                marginLeft: widthScreen * 0.04,
                color: colors.WHITE
            }}>Exclude ingredients or allergens</Text>
        </View>
        <Input
          placeholder={'E.g shellfish, mustard'}
          stylesContainer={{alignSelf:'center'}}
          placeholderTextColor={colors.TEXTGRAY}
          stylesInput={{color: colors.WHITE}}
          value={exclude}
          onChangeText={setExclude}
        />
      <View style = {{flexDirection:'row'}}>
        <FastImage
                source={require('../../assets/images/date.png')}
                  style={{
                    width: widthScreen * 0.07,
                    height: widthScreen * 0.07,
                    marginTop: heightScreen * 0.053,
                    marginLeft: widthScreen * 0.04
                  }}
            />
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                fontFamily: 'Poppins',
                marginTop: heightScreen * 0.056,
                marginLeft: widthScreen * 0.04,
                color: colors.WHITE
            }}>Time</Text>
        </View>
        <FlatList
        data={dataDate}
        horizontal
        renderItem={renderItemDate}
        style={{ alignSelf: 'center',}}
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
      />
      <GenerateButton
          title="Create Meal Plan"
          turns={turns}
          onPress={handleCreate}
          stylesContainer={{marginTop: heightScreen * 0.05}}
      />
      </ScrollView>
    <ReactNativeModal
      isVisible = {isVisible}
    >
      <View style = {styles.modalSuccess}>
        <AnimatedLottieView
                source={require('../../assets/lottie/97930-loading.json')}
                autoPlay
                loop
                style={{ width: 50, height: 50, alignSelf: 'center' }}
                    /> 
      </View>
    </ReactNativeModal>
    </SafeAreaView>
  )
}

export default MealPlanner

const styles = StyleSheet.create({
  container:{
    flex: 1,
    backgroundColor:colors.BG
  },
  containerHeader: {
    flexDirection: 'row',
    marginHorizontal: widthScreen * 0.05,
    alignItems: 'center',
    justifyContent:'space-between'
  },
  seperator: {
    height: 0.5,
    width: widthScreen,
    backgroundColor: colors.GRAYLIGHT,
    marginTop: heightScreen * 0.01,
  },
  dropdown: {
    width: widthScreen * 0.85,
    alignSelf: 'center',
    borderWidth: 0.5,
    marginTop: heightScreen * 0.02,
},
modalSuccess: {
  height: heightScreen * 0.3,
  width: widthScreen * 0.7,
  backgroundColor: colors.BG,
  alignSelf: 'center',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius:20
},
})
