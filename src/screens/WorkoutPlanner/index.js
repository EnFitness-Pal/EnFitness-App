import { Alert, FlatList, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import ButtonBack from '../../components/ButtonBack'
import FastImage from 'react-native-fast-image'
import {Slider} from '@miblanchard/react-native-slider';
import DropDownPicker from 'react-native-dropdown-picker'
import { useSelector } from 'react-redux'
import GenerateButton from '../../components/GenerateButton'
import LevelFilter from '../../components/LevelFilter'
import TurnsTooltip from '../../components/TurnsTooltip'
import TypeWorkout from '../../components/TypeWorkout'
import { createPlanGPT } from '../../api/Plan'
import { apiErrorMessage } from '../../api/errors'
import ReactNativeModal from 'react-native-modal'
import AnimatedLottieView from 'lottie-react-native'
import { AuthContext } from '../../context/AuthContext'
import usePlanTurns from '../../hooks/usePlanTurns'

const WEIGHT_GOALS = [
    { label: 'Maintain Weight', value: 'maintainweight' },
    { label: 'Cutting', value: 'cutting' },
    { label: 'Bulking', value: 'bulking' },
];

const ACTIVITY_LEVELS = [
    { label: 'Sedentary', value: 'sedentary' },
    { label: 'Lightly Active', value: 'lightlyactive' },
    { label: 'Moderately Active', value: 'moderatelyactive' },
    { label: 'Very Active', value: 'veryactive' },
    { label: 'Extremely Active', value: 'extremelyactive' },
];

const labelOf = (options, value) => options.find((option) => option.value === value).label;

const WorkoutPlanner = ({ navigation }) => {
    const { userID } = useContext(AuthContext)
    const theme = useSelector(state => state.state.theme);
    const turns = usePlanTurns('WorkoutCount');
    const [level, setLevel] = useState('Beginner');
    const [open, setOpen] = useState(false);
    const [openAL, setOpenAL] = useState(false);
    const [type, setType] = useState('Full Body');
    const [day, setDay] = useState(1);
    const [isVisible, setIsVisible] = useState(false);
    const [value, setValue] = useState('maintainweight');
    const [valueAL, setValueAL] = useState('sedentary');
    const openTimer = useRef();

    useEffect(() => () => clearTimeout(openTimer.current), []);

    const workouttype = [
        {
            label: 'Full Body',
            image: require('../../assets/typeworkout/body.png'),
        },
        {
            label: 'Cardio',
            image: require('../../assets/typeworkout/cardio.png'),
        },
        {
            label: 'Strength',
            image: require('../../assets/typeworkout/strength.png'),
        },
        {
            label: 'Yoga',
            image: require('../../assets/typeworkout/yoga.png'),
        },
        {
            label: 'Stretching',
            image: require('../../assets/typeworkout/stretching.png'),
        }
    ]

    const handleCreate = async () => {
        setIsVisible(true);
        try {
            const { data } = await createPlanGPT(userID, value, type, level, valueAL, day);
            const item = {
                WeightGoal: labelOf(WEIGHT_GOALS, value),
                TypeWorkout: type,
                FitnessLevel: level,
                ActivityLevel: labelOf(ACTIVITY_LEVELS, valueAL),
                ...data,
            };
            // First let the modal close.
            openTimer.current = setTimeout(() => navigation.push('WorkoutPlanDetail', { item }), 1000);
        } catch (err) {
            Alert.alert('Something went wrong', apiErrorMessage(err, 'Your plan could not be created. Please try again.'));
        } finally {
            setIsVisible(false);
        }
    };

  return (
    <SafeAreaView style = {styles.container}>
        <View style = {styles.containerHeader}>
            <ButtonBack
                name='chevron-back'
                size={28}
                onPress={() => navigation.goBack()}
            />
            <Text style = {{fontSize: 18, fontWeight: 'bold', color: colors.WHITE, alignSelf:'center'}}>Create your workout plan</Text>
            <TurnsTooltip turns={turns} />
        </View>
        <View style = {styles.seperator}/>
        <ScrollView>
            <View style = {{flexDirection:'row'}}>
                <FastImage
                    source={require('../../assets/rewards/achievement12.png')}
                      style={{
                        width: widthScreen * 0.08,
                        height: widthScreen * 0.08,
                        marginTop: heightScreen * 0.04,
                        marginLeft: widthScreen * 0.04
                      }}
                />
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '500',
                    fontFamily: 'Poppins',
                    marginTop: heightScreen * 0.043,
                    marginLeft: widthScreen * 0.04,
                    color: colors.WHITE
                    
                }}>What is your workout level?</Text>
            </View>
            <LevelFilter value={level} onChange={setLevel} stylesContainer={styles.containerFilter} />
            <View style = {{flexDirection:'row'}}>
                <FastImage
                    source={require('../../assets/rewards/achievement5.png')}
                      style={{
                        width: widthScreen * 0.08,
                        height: widthScreen * 0.08,
                        marginTop: heightScreen * 0.04,
                        marginLeft: widthScreen * 0.04
                      }}
                />
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '500',
                    fontFamily: 'Poppins',
                    marginTop: heightScreen * 0.043,
                    marginLeft: widthScreen * 0.04,
                    color: colors.WHITE,
                    marginBottom: heightScreen * 0.02
                    
                }}>What is your fitness goal?</Text>
            </View>
            <DropDownPicker
                open={open}
                value={value}
                items={WEIGHT_GOALS}
                setOpen={setOpen}
                setValue={setValue}
                enableOnAndroid={true}
                dropDownDirection='TOP'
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
                    marginTop: heightScreen * 0.002,
                    backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
                    borderColor: theme === 'dark' ? colors.WHITE : colors.BG,
                    borderWidth: 0.5,
                }}
                theme={theme === 'dark' ? 'DARK' : 'LIGHT'}
                listMode='SCROLLVIEW'
            />
            <View style = {{flexDirection:'row'}}>
                <FastImage
                    source={require('../../assets/rewards/achievement5.png')}
                      style={{
                        width: widthScreen * 0.08,
                        height: widthScreen * 0.08,
                        marginTop: heightScreen * 0.04,
                        marginLeft: widthScreen * 0.04
                      }}
                />
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '500',
                    fontFamily: 'Poppins',
                    marginTop: heightScreen * 0.045,
                    marginLeft: widthScreen * 0.04,
                    color: colors.WHITE,
                    marginBottom: heightScreen * 0.02
                    
                }}>What type of workout do you prefer?</Text>
            </View>
            <FlatList
                data={workouttype}
                horizontal={true}
                showsHorizontalScrollIndicator={false}
                renderItem={({item}) => <TypeWorkout item={item} 
                    stylesContainer={{
                        borderWidth: item.label === type ? 2:0,
                        borderColor: item.label === type ? colors.MAIN: null,
                    }}
                    onPress={() => {setType(item.label)}}
                />}
                style={{
                    marginTop: heightScreen * 0.01,
                    marginHorizontal: widthScreen * 0.04,
                }}
            />
            <View style = {{flexDirection:'row'}}>
                <FastImage
                    source={require('../../assets/rewards/achievement5.png')}
                      style={{
                        width: widthScreen * 0.08,
                        height: widthScreen * 0.08,
                        marginTop: heightScreen * 0.04,
                        marginLeft: widthScreen * 0.04
                      }}
                />
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '500',
                    fontFamily: 'Poppins',
                    marginTop: heightScreen * 0.043,
                    marginLeft: widthScreen * 0.04,
                    color: colors.WHITE,
                    marginBottom: heightScreen * 0.02
                    
                }}>What is your activity level?</Text>
            </View>
            <DropDownPicker
                open={openAL}
                value={valueAL}
                items={ACTIVITY_LEVELS}
                setOpen={setOpenAL}
                setValue={setValueAL}
                enableOnAndroid={true}
                dropDownDirection='TOP'
                  style={[styles.dropdown, {
                      backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
                      borderColor: openAL? colors.MAIN:"gray",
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
                    marginTop: heightScreen * 0.002,
                    backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
                    borderColor: theme === 'dark' ? colors.WHITE : colors.BG,
                    borderWidth: 0.5,
                }}
                theme={theme === 'dark' ? 'DARK' : 'LIGHT'}
                listMode='SCROLLVIEW'
            />
            <View style = {{flexDirection:'row',marginHorizontal: widthScreen * 0.04, width:widthScreen * 0.8}}>
                <FastImage
                    source={require('../../assets/rewards/achievement8.png')}
                      style={{
                        width: widthScreen * 0.08,
                        height: widthScreen * 0.08,
                        marginTop: heightScreen * 0.04,
                      }}
                />
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '500',
                    fontFamily: 'Poppins',
                    marginTop: heightScreen * 0.043,
                    marginLeft: widthScreen * 0.04,
                    color: colors.WHITE,
                    marginBottom: heightScreen * 0.02
                    
                }}>How many days should the workout plan cover?</Text>
            </View> 
              <Text style = {styles.day}>{day} {day === 1 ? 'Day' : 'Days'}</Text>
            <Slider
                value={day}
                animateTransitions
                animationType='timing'
                minimumValue={1}
                maximumValue={7}
                step={1}
                thumbTintColor={colors.MAIN}
                sliderValue={1}
                trackMarks={[1,2,3,4,5,6,7]}
                onValueChange={(values) => setDay(Number(values))}
                maximumTrackStyle={{backgroundColor: colors.GRAYLIGHT}}
                minimumTrackStyle={{backgroundColor: colors.MAIN}}
                containerStyle={{width: widthScreen * 0.85, alignSelf: 'center'}}
            />
            <GenerateButton
                title="Create Workout Plan"
                turns={turns}
                onPress={handleCreate}
                stylesContainer={{marginTop: heightScreen * 0.03}}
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

export default WorkoutPlanner

const styles = StyleSheet.create({
    container: {
        flex: 1,
      backgroundColor: colors.BG,  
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
    containerFilter: {
        marginTop: heightScreen * 0.02,
    },
    dropdown: {
        width: widthScreen * 0.85,
        alignSelf: 'center',
        borderWidth: 0,
        borderBottomWidth: 0.5,
    },
    day: {
        fontSize: 16,
        fontWeight: '500',
        fontFamily: 'Poppins',
        alignSelf: 'center',
        color: colors.WHITE,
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
