import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useContext, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { AxiosContext } from '../../context/AxiosContext';
import { colors, heightScreen, widthScreen } from '../../utility';
import FastImage from 'react-native-fast-image';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Button, Switch } from '@rneui/base';
import { useDispatch, useSelector } from 'react-redux';
import { setTheme } from '../../redux/features/state/stateSlice';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import CircularProgress from 'react-native-circular-progress-indicator';
import { getTotalTracking } from '../../api/Calories';
import AnimatedLottieView from 'lottie-react-native';
import { getRankingPerson } from '../../api/Ranking';
import { apiErrorMessage } from '../../api/errors';
import { claimPremium } from '../../redux/action/premium/preRequests';
import { toDay } from '../../utility/dates';
import { rankImage } from '../../utility/ranks';

const NO_TOTALS = { DailyCalories: 0, SumCalories: 0 };

const ProfileScreen = () => {
  const navigation = useNavigation();
  const theme = useSelector(state => state.state.theme);
  const checked = theme === 'dark';
  const dispatch = useDispatch();
  const authContext = useContext(AuthContext)
  const axiosContext = useContext(AxiosContext);
  const { userID } = authContext;
  const [data, setData] = useState(NO_TOTALS);
  const [loading, setLoading] = useState(true);
  const [rank, setRank] = useState('')
  const [point, setPoint] = useState(0)

  // What was shown before stays when loading it again fails.
  useFocusEffect(useCallback(() => {
    getTotalTracking(userID, toDay(new Date()))
      .then((response) => setData({ ...NO_TOTALS, ...response.data }))
      .catch((err) => console.log('Could not load the totals:', err.message))
      .finally(() => setLoading(false));
    getRankingPerson(userID)
      .then((response) => {
        setRank(response.data.CurrentRank);
        setPoint(response.data.CurrentPoint);
      })
      .catch((err) => console.log('Could not load the rank:', err.message));
  }, [userID]));

  const handleRestorePayment = async () => {
    const { premium, pending, error } = await claimPremium(dispatch, authContext.userID);
    if (premium) {
      Alert.alert('Success', "You've restored your payment!");
    } else if (pending.length > 0) {
      const orders = pending.map(({ orderId }) => orderId).join(', ');
      Alert.alert('Error', `${apiErrorMessage(error, 'Your payment could not be confirmed yet.')}\n\nPayPal order: ${orders}`);
    } else {
      Alert.alert('Restore payment', axiosContext.person?.IsPremium ? 'Your premium is already active.' : "You don't have a payment to restore.");
    }
    axiosContext.getPersonStack(authContext.userID);
  }

  const toggleSwitch = () => {
    dispatch(setTheme(checked ? 'light' : 'dark'));
  };
  return (
    <ScrollView style={theme === 'dark' ? styles.container: styles.containerlight}>
      <Text style={[styles.title, {color: theme === 'dark'? colors.WHITE: colors.BG }]}>Profile</Text>
      {loading ?
        <AnimatedLottieView
          source={require('../../assets/lottie/97930-loading.json')}
          autoPlay
          loop
          style={{ width: 150, height: 150, alignSelf: 'center' }}
        />:
      <View style={styles.containerHeader}>
        <CircularProgress
          value={((data.DailyCalories / (data.SumCalories + data.DailyCalories)) * 100) > 100 ?
            100 : (data.DailyCalories / (data.SumCalories + data.DailyCalories)) * 100 ?
                  (data.DailyCalories / (data.SumCalories + data.DailyCalories)) * 100 : 0}
          progressFormatter={(value) => {
            'worklet';
            if (value === 0) {
            return (value * data.DailyCalories / 1).toFixed(0);
            }
            else {
              return (value * data.DailyCalories / value).toFixed(0);
            }

          }}
          radius={60}
          showProgressValue={false}
          activeStrokeColor={"#A77C06"}
          activeStrokeWidth={8}
          inActiveStrokeColor={theme === 'dark'? colors.GRAYDARK: colors.GRAYLIGHT}
          activeStrokeSecondaryColor={colors.MAIN}
          inActiveStrokeWidth={10}
          progressValueColor={colors.WHITE}
        />
          <FastImage
            style={{ height: widthScreen * 0.26, width: widthScreen * 0.26, borderRadius: 60, position: 'absolute', marginTop:10, marginLeft:10 }}
            source={{ uri: axiosContext.person?.Avatar }}
            resizeMode={FastImage.resizeMode.cover}
          />
        <View style = {styles.containerJoined}>
          <Text style={[styles.textJoined, {color: theme === 'dark'? colors.WHITE: colors.BG }]}>Joined</Text>
          <Text style={[styles.textDate, {color: theme === 'dark'? colors.WHITE: colors.BG }]}>{axiosContext?.person?.EmailConfirmedAt}</Text>
        </View>
      </View>}
      <Text style={[styles.textName, { color: theme === 'dark' ? colors.WHITE : colors.BG }]}>{axiosContext?.person?.FullName}</Text>
      <View style={styles.containerBadges}>
        <FastImage
          source = {rankImage(rank)}
          resizeMode={FastImage.resizeMode.contain}
          style={{ height: widthScreen * 0.1, width: widthScreen * 0.1}}
        />
        <Text style={[styles.ranked, { color: theme === 'dark' ? colors.WHITE : colors.BG }]}>{rank}</Text>
        <Text style={[styles.dot, { color: theme === 'dark' ? colors.WHITE : colors.BG }]}>{'\u2B24'}</Text>
        <Text style={[styles.point, { color: theme === 'dark' ? colors.WHITE : colors.BG }]}>{point} {point > 1 ? 'points' : 'point'}</Text>
      </View>
      <View style = {styles.seperator}/>
      <View style={styles.containerOptions}>
        <TouchableOpacity
          style={styles.containerOption}
          onPress={() => navigation.navigate('UpdateProfile')}
        >
          <Ionicons
            name='person'
            size={30}
            color={theme === 'dark'? colors.WHITE: colors.BG }
          />
          <Text style={[styles.textOption, {color: theme === 'dark'? colors.WHITE: colors.BG }]}>Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.containerOption}
          onPress={() => navigation.navigate('UpdateBMI')}
        >
          <Ionicons
            name='ios-document-text'
            size={30}
            color={theme === 'dark'? colors.WHITE: colors.BG }
          />
          <Text style={[styles.textOption, {color: theme === 'dark'? colors.WHITE: colors.BG }]}>Update BMI</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.containerOption}
          onPress={() => navigation.navigate('Settings')}
        >
          <Ionicons
            name='ios-podium'
            size={30}
            color={theme === 'dark'? colors.WHITE: colors.BG }
          />
          <Text style={[styles.textOption, {color: theme === 'dark'? colors.WHITE: colors.BG }]}>Ranking</Text>
        </TouchableOpacity>
        <View style={styles.containerOption}>
          <Ionicons
            name='ios-eye'
            size={30}
            color={theme === 'dark'? colors.WHITE: colors.BG }
          />
          <Text style={[styles.textOption, {color: theme === 'dark'? colors.WHITE: colors.BG }]}>Dark Mode</Text>
          <Switch
            value={checked}
            onValueChange={toggleSwitch}
            style={{ marginLeft: widthScreen * 0.33 }}
            trackColor={{ true: colors.MAIN, false: colors.WHITE }}
          />
        </View>
      </View>
      <Text onPress={handleRestorePayment} style={styles.textRestore}>Restore payment</Text>
      <Button
        title='Logout'
        type='solid'
        containerStyle={{ marginTop: heightScreen * 0.05 }}
        buttonStyle={{
          backgroundColor: colors.MAIN,
          borderRadius: 20,
          height: heightScreen * 0.05,
          width: widthScreen * 0.8,
          alignSelf: 'center',
        }}
        titleStyle={{ fontSize: 15, fontWeight: 'bold' }}
        onPress={() => authContext.logout()}
      />
    </ScrollView>
  )
}

export default ProfileScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  containerlight: {
    flex: 1,
    backgroundColor: colors.WHITE,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.WHITE,
    marginTop: heightScreen * 0.05,
    alignSelf: 'center',
  },
  containerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: widthScreen * 0.1,
    marginTop: heightScreen * 0.03,
  },
  containerJoined: {
    justifyContent: 'center',
    marginHorizontal: widthScreen * 0.06,
  },
  textJoined: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.GRAYLIGHT,
  },
  textDate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.WHITE,
    marginTop: heightScreen * 0.01,
  },
  textName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.WHITE,
    marginLeft: heightScreen * 0.04,
    marginTop: heightScreen * 0.02,
  },
  containerBadges: {
    flexDirection: 'row',
    marginTop: heightScreen * 0.02,
    marginHorizontal: widthScreen * 0.08,
  },
  seperator: {
    marginTop:heightScreen * 0.03,
    height: 0.5,
    width: widthScreen * 0.8,
    backgroundColor: colors.GRAYLIGHT,
    alignSelf: 'center',
  },
  containerOptions: {
    flex: 1,
    width: widthScreen * 0.8,
    marginTop: heightScreen * 0.03,
  },
  containerOption: {
    marginLeft: widthScreen * 0.08,
    flexDirection: 'row',
    marginVertical: heightScreen * 0.008,
  },
  textOption: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: widthScreen * 0.04,
    alignSelf: 'center',
  },
  ranked:{
    alignSelf:'center',
    fontWeight:'700',
    fontSize: 20,
    color:'#FFFFFF',
    fontFamily:'Poppins',
    marginLeft: widthScreen * 0.03
  },
  dot:{
    alignSelf:'center',
    fontWeight:'700',
    fontSize: 10,
    color:'#FFFFFF',
    fontFamily:'Poppins',
    marginLeft: widthScreen * 0.03
  },
  point:{
    alignSelf:'center',
    fontWeight:'700',
    fontSize: 20,
    color:'#FFFFFF',
    fontFamily:'Poppins',
    marginLeft: widthScreen * 0.03
  },
  textRestore:{
    textDecorationLine:'underline',
    fontSize:16,
    color: colors.MAIN,
    fontWeight:'bold',
    fontFamily:'Poppins',
    alignSelf:'flex-end',
    marginRight: widthScreen * 0.05,
    marginTop: heightScreen * 0.02
},
})
