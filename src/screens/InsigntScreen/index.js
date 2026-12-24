import { Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useContext, useRef, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import CalendarStrip from 'react-native-calendar-strip';
import { Calendar } from 'react-native-calendars';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Fontisto from 'react-native-vector-icons/Fontisto';
import CircularProgress from 'react-native-circular-progress-indicator';
import { AuthContext } from '../../context/AuthContext';
import { getStatisticCalories, getTotalTracking } from '../../api/Calories';
import Accordion from 'react-native-collapsible/Accordion';
import Lottie from 'lottie-react-native';
import CardInfo from '../../components/CardInfo';
import CardFood from '../../components/CardFood';
import { deleteTrackingEx, deleteTrackingFood, getDailyTrackingExercise, getDailyTrackingFood } from '../../api/Tracking';
import { apiErrorMessage, emptyIfNotFound } from '../../api/errors';
import CardEx from '../../components/CardEx';
import Circular from '../../components/Circular';
import { useFocusEffect } from '@react-navigation/native';
import { toDay, toShortDate } from '../../utility/dates';
import ListMessage from '../../components/ListMessage';
import ModalGlobal from '../../components/ModalGlobal';

const NO_TOTALS = {
  DailyCalories: 0,
  SumCalories: 0,
  ExerciseCalories: 0,
  DailyCarbs: 0,
  DailyProtein: 0,
  DailyFat: 0,
};

const FIRST_DAY = '2023-01-01';

const InsigntScreen = () => {
  const { userID } = useContext(AuthContext);
  // YYYY-MM-DD
  const [date, setDate] = useState(() => toDay(new Date()))
  const [showCalendar, setShowCalendar] = useState(false);
  const [data, setData] = useState(NO_TOTALS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSections, setActiveSections] = useState([]);
  const [trackingFood, setTrackingFood] = useState([]);
  const [trackingEx, setTrackingEx] = useState([]);
  const [chartDataProcess, setChartDataProcess] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const [type, setType] = useState('ask');
  // What to delete: { remove, id }
  const [selected, setSelected] = useState(null);
  const lastRequest = useRef(0);
  const today = toDay(new Date());

  const load = useCallback(async () => {
    const request = ++lastRequest.current;
    try {
      const [totals, statistic, food, exercises] = await Promise.all([
        getTotalTracking(userID, date),
        getStatisticCalories(userID, date),
        getDailyTrackingFood(userID, date).catch(emptyIfNotFound),
        getDailyTrackingExercise(userID, date).catch(emptyIfNotFound),
      ]);
      // The user may have picked another day meanwhile.
      if (request !== lastRequest.current) {
        return;
      }
      setData({ ...NO_TOTALS, ...totals.data });
      setChartDataProcess(Object.entries(statistic.data.CaloriesByDay ?? {}).map(([day, calories]) => ({ date: day, calories })));
      setTrackingFood(food.data ?? []);
      setTrackingEx(exercises.data ?? []);
      setError(null);
    } catch (err) {
      if (request === lastRequest.current) {
        setError(err);
      }
    } finally {
      if (request === lastRequest.current) {
        setLoading(false);
      }
    }
  }, [userID, date]);

  useFocusEffect(useCallback(() => {
    load();
    return () => {
      lastRequest.current += 1;
    };
  }, [load]));

  const changeDate = (day) => {
    const next = toDay(day);
    if (next !== date) {
      setLoading(true);
      setDate(next);
    }
  };

  const askToDelete = (remove, id) => {
    setSelected({ remove, id });
    setType('ask');
    setIsVisible(true);
  };

  const handleDelete = async () => {
    setType('loading');
    try {
      await selected.remove(selected.id);
      setType('success');
      load();
    } catch (err) {
      setIsVisible(false);
      Alert.alert('Something went wrong', apiErrorMessage(err, 'This was not deleted. Please try again.'));
    }
  };

  const tdee = data.SumCalories + data.DailyCalories;

  const SECTIONS = [
    {
      title: 'First',
      content: trackingFood,
    },
    {
      title: 'Second',
      content: trackingEx,
    },
  ];
  const renderHeader = (section, index, isActive) => (
    <CardInfo
      title={section.title === 'First' ? "Daily Tracking Meal" : "Daily Tracking Exercise"}
      styleContainer={{
        flex: 1,
        borderLeftColor: section.title === 'First' ? "#FF6000" : "#009FBD",
        borderLeftWidth: 5,
        alignSelf: 'center',
        marginTop: heightScreen * 0.02,
        width: widthScreen * 0.9,
      }}
      onActive={isActive}
    />
  );

  const renderContent = (section) => {
    const isFood = section.title === 'First';
    if (section.content.length === 0) {
      return (
        <View>
          <Text style={styles.textnone}>{isFood ? "You don't have any tracking meal today!" : "You don't have any tracking exercise today!"}</Text>
        </View>
      );
    }
    return (
      <FlatList
        data={section.content}
        renderItem={({ item, index }) => isFood
          ? <CardFood item={item} index={index} onPressDel={() => askToDelete(deleteTrackingFood, item.Id)}/>
          : <CardEx item={item} index={index} onPressDel={() => askToDelete(deleteTrackingEx, item.TrackingExerciseId)}/>}
        keyExtractor={(item) => String(isFood ? item.Id : item.TrackingExerciseId)}
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        style = {{alignSelf: 'center', paddingBottom: heightScreen * 0.02}}
      />
    );
  };
  return (
    <View style={styles.container}>
      <CalendarStrip
        scrollable
        style={{ height: heightScreen * 0.22, width: widthScreen, backgroundColor: colors.GRAYDARK}}
        calendarColor={'transparent'}
        onHeaderSelected={() => setShowCalendar(true)}
        calendarHeaderStyle={{ color: 'white', fontSize: 17, fontWeight: 'bold', backgroundColor: 'transparent', marginTop: heightScreen * 0.055, marginBottom: heightScreen * 0.04 }}
        calendarHeaderFormat='MMM YYYY'
        dateNumberStyle={{ color: colors.GRAYLIGHT, fontSize: 17 }}
        dateNameStyle={{ color: colors.GRAYLIGHT, fontSize: 13, marginVertical: 5, fontWeight: 'bold' }}
        highlightDateContainerStyle={{ backgroundColor: colors.MAIN }}
        dayContainerStyle={{ backgroundColor: colors.BACK, borderRadius: 20, height: 65, width: 40}}
        onDateSelected={changeDate}
        selectedDate={date}
        minDate={FIRST_DAY}
        maxDate={today}
        daySelectionAnimation={{ type: 'background', duration: 30, highlightColor: colors.MAIN }}
        highlightDateNumberStyle={{ color: colors.WHITE, fontSize: 17 }}
        highlightDateNameStyle={{ color: colors.WHITE, fontWeight: 'bold', fontSize: 13 }}
        iconStyle={{ tintColor: 'transparent' }}
      />
      <Modal visible={showCalendar} animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCalendar(false)}
      >
        <View style={styles.modalContainer}>
          <Calendar
            current={date}
            minDate={FIRST_DAY}
            maxDate={today}
            onDayPress={({ dateString }) => {
              changeDate(dateString);
              setShowCalendar(false);
            }}
            style={{
              width: widthScreen - 40,
              height: heightScreen * 0.42,
              backgroundColor: colors.BG,
              shadowColor: colors.WHITE,
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
            }}
            theme={{
              arrowColor: colors.MAIN,
              calendarBackground: colors.BG,
              selectedDayBackgroundColor: colors.MAIN,
              selectedDayTextColor: colors.WHITE,
              todayTextColor: colors.MAIN,
              dayTextColor: colors.WHITE,
              textDisabledColor: colors.GRAYLIGHT,
              textDayFontWeight: 'bold',
            }}
          />
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close the calendar" onPress={() => setShowCalendar(false)} style={styles.containerButton}>
            <Ionicons
              name =  "close-circle-sharp"
              style={styles.modalCloseButton}
              size= {20}
            />
          </TouchableOpacity>
        </View>
      </Modal>
    {loading ? <Lottie
          source={require('../../assets/lottie/97930-loading.json')}
          autoPlay
          loop
          style={{ width: 150, height: 150, alignSelf: 'center', marginTop: heightScreen * 0.07 }}
        /> :
      <ScrollView style={{ flex: 1 }}>
      {error ? <ListMessage error={error} /> : null}
      <View style={styles.containerBody}>
          <View style = {{alignItems: 'center', width:widthScreen * 0.25}}>
          <Text style={{ color: colors.GRAYLIGHT, fontSize: 13, fontWeight: 'bold', marginBottom: 10 }}>Eaten</Text>
            <Text style={{ color: colors.WHITE, fontSize: 36, fontWeight: '300' }}>{data.DailyCalories ||  0}</Text>
          <Ionicons name={'ios-fast-food-outline'} size = {20} color={colors.MAIN} />
          </View>
          <View style = {{   width: widthScreen * 0.4,alignSelf: "center", alignItems: 'center', marginHorizontal:10}}>
              <CircularProgress
                value={((data.DailyCalories / tdee) * 100) > 100 ?
                  100 : (data.DailyCalories / tdee) * 100 ?
                        (data.DailyCalories / tdee) * 100 : 0}
                progressFormatter={(value) => {
                  'worklet';
                  if (value === 0) {
                  return (value * data.DailyCalories / 1).toFixed(0);
                  }
                  else {
                    return (value * data.DailyCalories / value).toFixed(0);
                  }

                }}
                radius={80}
                activeStrokeColor={"#A77C06"}
                activeStrokeWidth={10}
                inActiveStrokeColor={colors.GRAYDARK}
                activeStrokeSecondaryColor={colors.MAIN}
                title='Active Calories'
                titleColor={colors.GRAYLIGHT}
                titleStyle={{ fontSize: 13, fontWeight: 'bold' }}
                progressValueColor={colors.WHITE}
                progressValueStyle={{ fontSize: 36, fontWeight: '300' }}
                subtitle={'/' + tdee}
                subtitleStyle={{ fontSize: 15, fontWeight: 'bold' }}
              />    
          </View>
        <View style = {{alignItems: 'center',  width:widthScreen * 0.25}}>
          <Text style={{ color: colors.GRAYLIGHT, fontSize: 13, fontWeight: 'bold' }}>Burned</Text>
            <Text style={{ color: colors.WHITE, fontSize: 36, fontWeight: '300' }}>{data.ExerciseCalories ||  0}</Text>
          <Fontisto name={'fire'} size = {20} color={'#FE1B17'} />
          </View>
      </View>
      <View style={[styles.containerTracking, {right: 0}]}>
          <CircularProgress
            value={
              ((data.DailyCarbs / data.TDEECarbs) * 100) > 100 ? 100 : (data.DailyCarbs / data.TDEECarbs) * 100 ? (data.DailyCarbs / data.TDEECarbs) * 100 : 0
            }
            progressFormatter={(value) => {
              'worklet';
              if (value === 0) {
               return (value * data.DailyCarbs / 1).toFixed(0);
              }
              else {
                return (value * data.DailyCarbs / value).toFixed(0);
              }

            }}
            radius={50}
            activeStrokeColor={'#rgba(150,15,15,1)'}
            inActiveStrokeColor={colors.GRAYDARK}
            activeStrokeSecondaryColor={'#rgba(247,0,0,1)'}
            title='Carbs'
            titleColor={colors.GRAYLIGHT}
            titleStyle={{ fontSize: 13, fontWeight: 'bold' }}
            progressValueColor={colors.WHITE}
            progressValueStyle={{ fontSize: 25, fontWeight: '300' }}
            subtitle={'/' + (data.TDEECarbs ? data.TDEECarbs : "0")}
            subtitleColor={'#rgba(247,0,0,1)'}
            subtitleStyle={{ fontSize: 13, fontWeight: 'bold' }}
          />
          <CircularProgress
            value={
              ((data.DailyProtein / data.TDEEProtein) * 100) > 100 ? 100 : (data.DailyProtein / data.TDEEProtein) * 100 ? (data.DailyProtein / data.TDEEProtein) * 100 : 0
            }
            progressFormatter={(value) => {
              'worklet';
              if (value === 0) {
               return (value * data.DailyProtein / 1).toFixed(0);
              }
              else {
                return (value * data.DailyProtein / value).toFixed(0);
              }

            }}
            maxValue={100}
            radius={50}
            activeStrokeColor={'# rgba(39,103,187,1)'}
            activeStrokeWidth={6}
            inActiveStrokeColor={colors.GRAYDARK}
            activeStrokeSecondaryColor={'#8c0bb0'}
            title='Protein'
            titleColor={colors.GRAYLIGHT}
            titleStyle={{ fontSize: 13, fontWeight: 'bold' }}
            progressValueColor={colors.WHITE}
            progressValueStyle={{ fontSize: 25, fontWeight: '300' }}
            subtitle={'/' + (data.TDEEProtein ? data.TDEEProtein : "0")}
            subtitleColor={'#rgba(74,105,187,1)'}
            subtitleStyle={{ fontSize: 13, fontWeight: 'bold' }}
          />
          <CircularProgress
            value={
              (((data.DailyFat / data.TDEEFat) * 100) > 100 )? 100 : ((data.DailyFat / data.TDEEFat) * 100) ? ((data.DailyFat / data.TDEEFat) * 100) : 0
            }
            progressFormatter={(value) => {
              'worklet';
              if (value === 0) {
               return (value * data.DailyFat / 1).toFixed(0);
              }
              else {
                return (value * data.DailyFat / value).toFixed(0);
              }

            }}
            radius={50}
            activeStrokeColor={'#rgba(123,216,96,1)'}
            activeStrokeWidth={6}
            inActiveStrokeColor={colors.GRAYDARK}
            activeStrokeSecondaryColor={'#rgba(99,162,17,1) '}
            title='Fats'
            titleColor={colors.GRAYLIGHT}
            titleStyle={{ fontSize: 13, fontWeight: 'bold' }}
            progressValueColor={colors.WHITE}
            progressValueStyle={{ fontSize: 25, fontWeight: '300' }}
            subtitle={'/' + (data.TDEEFat ? data.TDEEFat : "0")}
            subtitleColor={'#rgba(252,195,12,1)'}
            subtitleStyle={{ fontSize: 13, fontWeight: 'bold' }}
          />
        </View>
          <View style={styles.containerChart}>
            <Text style={styles.textChart}>Your daily calories</Text>
            <Text style={styles.textsubChart}>Last 7 days</Text>
            <View style={styles.containerProgressChart}>
              <FlatList
                data={chartDataProcess}
                renderItem={({ item, index }) => {
                  return (
                    <Circular
                      value={
                        (((item?.calories / tdee) * 100) > 100) ? 100 : ((item?.calories / tdee) * 100) ? ((item.calories / tdee) * 100) : 0
                      }
                      progressFormatter={(value) => {
                        'worklet';
                        if (value === 0) {
                          return (value * item?.calories / 1).toFixed(0);
                        }
                        else {
                          return (value * item?.calories / value).toFixed(0);
                        }

                      }}
                      date={toShortDate(item.date).split(" ")[1]}
                    />
                  )
                }}
                keyExtractor={(item, index) => index.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                scrollEnabled={false}
                initialNumToRender={7}
                maxToRenderPerBatch={7}
                updateCellsBatchingPeriod={7}
              />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: widthScreen * 0.04, marginVertical: 10 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.GRAYLIGHT }} />
              <View style={{ flex: 1, height: 1, backgroundColor: colors.GRAYLIGHT }} />
              <View style={{ flex: 1, height: 1, backgroundColor: colors.GRAYLIGHT }} />
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.GRAYLIGHT }} />
            </View>
            <View style={styles.dateline}>
              <Text style={styles.textDate}>{toShortDate(chartDataProcess[0]?.date)}</Text>
              <Text style={[styles.textDate, { marginLeft: widthScreen * 0.67 }]}>{toShortDate(chartDataProcess[6]?.date)}</Text>
            </View>
          </View>    

      <View style ={{flex:1}}>
      <Accordion
        sections={SECTIONS}
        activeSections={activeSections}
        renderHeader={renderHeader}
        renderContent={renderContent}
        onChange={setActiveSections}
        containerStyle={{ marginTop:heightScreen * 0.05, }}
        underlayColor='transparent'
        touchableComponent={TouchableOpacity}
        sectionContainerStyle={{paddingBottom:20}}
      />
      </View>
      </ScrollView>}
      <ModalGlobal
        isVisible={isVisible}
        type={type}
        question="Do you want to delete this tracking?"
        doneText="You've deleted this tracking!"
        onConfirm={handleDelete}
        onCancel={() => setIsVisible(false)}
        onDone={() => setIsVisible(false)}
      />
    </View>
  )
}

export default InsigntScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  modalContainer: {
    position: 'absolute',
    backgroundColor: "transparent",
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  modalCloseButton: {
    fontWeight: 'bold',
    color: colors.MAIN,
  },
  containerButton: {
    alignItems: 'center',
    zIndex: 1,
  },
  containerBody: {
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'center',
    marginTop: heightScreen * 0.04,
    flexDirection: 'row',
  },
  containerTracking: {
    marginTop: heightScreen * 0.04,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: widthScreen * 0.05,
  },
  containerChart: {
    flex:1,
    marginTop: heightScreen * 0.04,
    backgroundColor: colors.SILVER,
    marginHorizontal: heightScreen * 0.02,
    borderRadius: 20,
    padding:10,
  },
  textChart: {
    marginLeft: widthScreen * 0.03,
    color: colors.WHITE,
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily:'Poppins-Light',
  },
  textsubChart: {
    marginLeft: widthScreen * 0.03,
    color: colors.WHITE,
    fontSize: 14,
    fontFamily: 'Poppins-Light',
    fontWeight: '500',
  },
  containerProgressChart: {
    flexDirection: 'row',
    alignSelf: 'center',
    marginTop: heightScreen * 0.01,
  },
  dateline: {
    flexDirection: 'row',
  },
  textDate: {
    color: colors.WHITE,
    fontSize: 14,
    fontFamily: 'Poppins-Light',
    fontWeight: '500',
  },
  textnone:{
    marginTop: heightScreen * 0.03,
    alignSelf:'center',
    fontSize: 16,
    fontFamily:'Poppins',
    color:colors.WHITE,
    fontWeight:'600'
  },
})
