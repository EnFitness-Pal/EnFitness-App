import { Alert, FlatList, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import CreatePlan from '../../components/CreatePlan'
import WorkoutPlanCard from '../../components/WorkoutPlanCard'
import Button from '../../components/Button'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import FastImage from 'react-native-fast-image'
import WorkoutAdmin from '../../components/WorkoutAdmin'
import { planData } from '../../assets/PlanData'
import { AuthContext } from '../../context/AuthContext'
import AnimatedLottieView from 'lottie-react-native'
import ReactNativeModal from 'react-native-modal'
import { addTrackingPoint, trackingExercise } from '../../api/Tracking'
import { getPlan } from '../../api/Plan'
import { apiErrorMessage } from '../../api/errors'
import ButtonBack from '../../components/ButtonBack'
import ListMessage from '../../components/ListMessage'
import ModalRanking from '../../components/ModalRanking'

const PlanScreen = () => {
  const navigation = useNavigation();
  const { userID } = useContext(AuthContext)
  const [day, setDay] = useState('Day1')
  const [loading, setLoading] = useState(true)
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(null);
  const [loadingTracking, setLoadingTracking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [modalRank, setModalRank] = useState(false);
  const [dataRank, setDataRank] = useState(null);
  const rankTimer = useRef();

  useEffect(() => () => clearTimeout(rankTimer.current), []);

  const days = Object.keys(plan ?? {}).filter((key) => key.startsWith('Day') && plan[key]?.length > 0);
  const shownDay = days.includes(day) ? day : days[0];

  useFocusEffect(useCallback(() => {
    let current = true;
    getPlan(userID)
      .then((data) => {
        if (current) {
          setPlan(data);
          setError(null);
        }
      })
      .catch((err) => current && setError(err))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [userID]));

  // Resolves to whether the exercise was tracked.
  const submitExercise = async (item) => {
    const minutes = Number(item.Minutes);
    setLoadingTracking(true);
    setIsVisible(true);
    try {
      await trackingExercise(userID, item.ExerciseName, Math.floor(Number(item.TotalCalories) / minutes) || 0, minutes);
    } catch (err) {
      setIsVisible(false);
      Alert.alert('Something went wrong', apiErrorMessage(err, 'Your exercise was not tracked. Please try again.'));
      return false;
    }
    const newRank = await addTrackingPoint(userID);
    setLoadingTracking(false);
    if (newRank) {
      setDataRank(newRank);
      setIsVisible(false);
      // iOS cannot show a modal while another one is still closing.
      rankTimer.current = setTimeout(() => setModalRank(true), 1000);
    }
    return true;
  };

  return (
    <SafeAreaView style = {styles.container}>
      <ScrollView>
        <View style = {{
          flexDirection: 'row',
          marginHorizontal: widthScreen * 0.05,
          alignItems: 'center'}}>
          <ButtonBack
            name={'chevron-back'}
            size={28}
            onPress={() => navigation.goBack()}
          />
          <Text style = {styles.title}>Workout Plan</Text>
        </View>
        <CreatePlan
          onPress={() => navigation.navigate('WorkoutPlanner')}
          text = {'Build a workout plan for your daily or week!'}
          image={require('../../assets/images/workout.png')}
        />
        <View style = {styles.seperator}/>
        <View style={styles.containerPlan}>
            <FastImage
                source={require('../../assets/typeworkout/plan.png')}
                  style={{
                    width: widthScreen * 0.06,
                    height: widthScreen * 0.06,
                    marginLeft: widthScreen * 0.04
                  }}
            />
            <Text style = {styles.textplan}>See your workout plan</Text>
        </View>
        {loading ? <AnimatedLottieView
                source={require('../../assets/lottie/97930-loading.json')}
                autoPlay
                loop
                style={{ width: 50, height: 50, alignSelf: 'center' }}
                  />:
          days.length > 0?
          <>
          <View style={styles.containerDay}>
          <FlatList
            data={days}
            keyExtractor={(item) => item}
            renderItem={({ item }) =><Button
                    title={item.replace('Day', 'Day ')}
                    stylesContainer={{
                      width: widthScreen * 0.18,
                      height: heightScreen * 0.035,
                      backgroundColor: shownDay === item?colors.MAIN: colors.GRAYICON,
                      marginRight: widthScreen * 0.01,

                    }}
                    stylesTitle={{color: colors.WHITE, fontSize: 13, fontWeight: 'bold', textAlign: 'center'}}
                    onPress={() =>setDay(item)}
                />   }
            horizontal
            showsHorizontalScrollIndicator={false}
            style = {{marginTop: heightScreen * 0.02, marginHorizontal: widthScreen * 0.05}}
          />
        </View>
        <FlatList
            data={plan[shownDay]}
            keyExtractor={(item) => String(item.Id)}
            renderItem={({ item }) => <WorkoutPlanCard item={item} submitCountdown={() => submitExercise(item)}/>}
            horizontal
            showsHorizontalScrollIndicator={false}
        />
        </>
        : <ListMessage error={error} text="You don't have any workout plan!" />
        }
        <View style = {styles.seperator}/>
        <View style = {styles.containerPlan}>
          <FastImage
              source={require('../../assets/typeworkout/target.png')}
                style={{
                  width: widthScreen * 0.06,
                  height: widthScreen * 0.06,
                  marginLeft: widthScreen * 0.04
                }}
          />
            <Text style = {styles.textplan}>Join a workout plan</Text>
        </View>
        <View style = {[styles.containerPlan, {marginTop: heightScreen * 0.01, marginLeft:widthScreen * 0.02}]}>
            <Text style = {[styles.textplan,{fontSize:14, marginLeft: widthScreen * 0.05}]}>Recommended for you</Text>
        </View>
        <FlatList
          data={planData}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => {
            return (
              <View style = {{marginLeft: heightScreen * 0.015}}>
              <WorkoutAdmin item={item} />
              </View>
            )
          }}
        />
      </ScrollView>
      <ReactNativeModal 
        animationIn="zoomIn"
        animationOut="zoomOut"
        animationInTiming={800}
        isVisible={isVisible}>
        {loadingTracking ?
        <View style={styles.modal}>
          <AnimatedLottieView 
            source={require('../../assets/lottie/97930-loading.json')} 
            autoPlay 
            loop
            style={{height: 50, width: 50, alignSelf:'center'}}
          />
        </View>
        : <View style={styles.modal}>
          <Text style = {styles.textTracking}>Tracking Successful!</Text>
          <AnimatedLottieView 
            source={require('../../assets/lottie/91001-success.json')} 
            autoPlay 
            loop ={false}
            duration={900}
            style={{height: 80, width: 80, marginVertical: heightScreen * 0.01}}
          />
          <Button
            stylesContainer={styles.buttonModal}
            title="Continue Tracking"
            onPress={() => setIsVisible(false)} />
        </View>}
      </ReactNativeModal>
      <ModalRanking isVisible={modalRank} onPressButton={() => setModalRank(false)} item={dataRank}/>
    </SafeAreaView>
  )
}

export default PlanScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.BG,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.WHITE,
        alignSelf: 'center',
        fontFamily: 'Poppins',
        marginLeft: widthScreen * 0.16
    },
    seperator: {
      height: 6,
      width: widthScreen,
      backgroundColor: colors.GRAYLIGHT,
      marginTop: heightScreen * 0.03,
    },
    containerPlan:{
      marginTop: heightScreen * 0.03,
      flexDirection: 'row',
    },
    textplan:{
      fontSize: 18,
      fontFamily: 'Poppins',
      fontWeight: 'bold',
      color: colors.WHITE,
      marginLeft: widthScreen * 0.02,
    },
    containerDay:{
      height: heightScreen * 0.07,
    },
  modal: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.BG,
    width: widthScreen * 0.8,
    height: heightScreen * 0.35,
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
  textTracking: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    fontWeight: 'bold',
    color: colors.MAIN,
  },
  buttonModal: {
    width: widthScreen * 0.6,
    height: heightScreen * 0.05,
    backgroundColor: colors.MAIN,
    borderRadius: 20,
    marginVertical: heightScreen * 0.02,
    marginTop: heightScreen * 0.05
  },
})
