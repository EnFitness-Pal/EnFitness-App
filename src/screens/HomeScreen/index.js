import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useContext, useMemo, useRef, useState } from 'react'
import FastImage from 'react-native-fast-image'
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, heightScreen, widthScreen } from '../../utility'
import { toDayLabel } from '../../utility/dates';
import TipsData from '../../assets/TipsData';
import FoodRecipe from '../../components/FoodRecipe';
import IconBottom from '../../assets/fonts'
import Carousel from 'react-native-snap-carousel';
import { getRandomRecipes } from '../../api/Recipes';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import WorkoutItem from '../../components/WorkoutItem';
import LevelFilter from '../../components/LevelFilter';
import ListMessage from '../../components/ListMessage';
import TrackExerciseModal from '../../components/TrackExerciseModal';
import { getExercises } from '../../api/Exercise';
import { getWorkouts } from '../../api/Workout';
import { AuthContext } from '../../context/AuthContext';
import Exercise from '../../components/Exercise';
import Lottie from 'lottie-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AxiosContext } from '../../context/AxiosContext';
import { getAllFav } from '../../redux/action/favorites/favRequests';
import useOpenWorkout from '../../hooks/useOpenWorkout';

const greeting = (hour) => hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good night';

const LOADING = { items: null, error: null };

// Rows that were shown before stay when loading them again fails.
const failed = (error) => (previous) => ({ items: previous.items ?? [], error });

const Section = ({ list, text, ...props }) => {
    if (!list.items) {
        return (
            <Lottie
                source={require('../../assets/lottie/97930-loading.json')}
                autoPlay
                loop
                style={styles.loading}
            />
        );
    }
    return list.items.length > 0
        ? <Carousel data={list.items} sliderWidth={widthScreen} loop={true} {...props} />
        : <ListMessage error={list.error} text={text} />;
};

const HomeScreen = () => {
    const theme = useSelector(state => state.state.theme);
    const navigation = useNavigation();
    const { userID } = useContext(AuthContext);
    const { person } = useContext(AxiosContext);
    const dispatch = useDispatch();
    const { openWorkout, premiumModal } = useOpenWorkout();
    const [recipes, setRecipes] = useState(LOADING);
    const [workouts, setWorkouts] = useState(LOADING);
    const [exercises, setExercises] = useState(LOADING);
    const [level, setLevel] = useState('Beginner');
    const [itemEx, setItemEx] = useState(null);
    const hasRecipes = useRef(false);

    const now = new Date();
    const today = toDayLabel(now);
    // A new tip every day.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const tip = useMemo(() => TipsData[Math.floor(Math.random() * TipsData.length)], [today]);

    const renderRecipe = ({ item, index }) => <FoodRecipe item={item} index={index} />;
    const renderWorkout = ({ item }) => <WorkoutItem item={item} onPress={() => openWorkout(item)} />;
    const renderExercise = ({ item }) => <Exercise item={item} onPress={() => setItemEx(item)} />;

    useFocusEffect(useCallback(() => {
        let current = true;
        getWorkouts({ difficulty: level })
            .then(({ Data }) => current && setWorkouts({ items: Data, error: null }))
            .catch((error) => current && setWorkouts(failed(error)));
        return () => {
            current = false;
        };
    }, [level]));

    useFocusEffect(useCallback(() => {
        let current = true;
        getExercises({ pageSize: 5 })
            .then(({ Data }) => current && setExercises({ items: Data, error: null }))
            .catch((error) => current && setExercises(failed(error)));
        // The hearts stay as they are when this fails.
        getAllFav(dispatch, userID).catch((err) => console.log('Could not load the favorites:', err.message));
        return () => {
            current = false;
        };
    }, [dispatch, userID]));

    // Random recipes cost quota, so only until there are some.
    useFocusEffect(useCallback(() => {
        if (hasRecipes.current) {
            return;
        }
        getRandomRecipes(10)
            .then(({ data }) => {
                hasRecipes.current = true;
                setRecipes({ items: data?.recipes ?? [], error: null });
            })
            .catch((error) => setRecipes(failed(error)));
    }, []));

  return (
    <SafeAreaView style={theme === 'dark' ? styles.container: styles.containerlight}>
        <ScrollView>
        <View style={styles.containerHeader}>
            <View style = {{flexDirection:'row', justifyContent:'space-between', marginHorizontal:widthScreen * 0.03}}>
                <Text style={{
                    fontSize: 36,
                    marginLeft:10, 
                    color:theme === 'dark'?colors.WHITE: colors.GRAYDARK,
                    fontWeight: 'bold',
                    width: widthScreen * 0.6,
                }}>{'Hello' + ', ' + `${person?.FullName || ''}!`}
                </Text>
                <View style = {{flexDirection:'row', marginTop:heightScreen * 0.012, justifyContent:'space-between'}}>
                {person?.IsPremium === false?<TouchableOpacity accessibilityRole="button" accessibilityLabel="Upgrade to Premium" onPress={()=> navigation.navigate('PremiumScreen')}>
                    <IconBottom name={'crown-svgrepo-com'} size={28} color={'orange'} style={{marginTop:-1}} />
                </TouchableOpacity>:null}
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="My bookmarks" onPress={()=> navigation.navigate('Bookmarks')}>
                    <Ionicons name={'ios-bookmark'} size={25} color={colors.GRAYLIGHT} />
                </TouchableOpacity>
                </View>
            </View>
        </View>
        <Text style={{flex:1, fontWeight: 'bold', fontSize:16, color:colors.GRAYLIGHT,  marginLeft: widthScreen * 0.07, marginTop:heightScreen * 0.01}}>{greeting(now.getHours())}</Text>
        <View style={styles.containerBody}>
            <View style ={styles.containerTitle}>
                <Text style={styles.texttitle}>TIPS OF THE DAY</Text>
                <Ionicons
                    name ={'ios-bulb-outline'}
                    size={25}
                    color={colors.MAIN}
                    style={styles.iconBulb}
                  />
                  <Text style={styles.textdate}>{today}</Text>
            </View>
              <Text style={[styles.texttip, { color: theme === 'dark'? colors.WHITE: colors.GRAYDARK }]}>{tip?.title.toUpperCase()}</Text>
            <ScrollView style ={styles.scrolltext}>
                  <Text
                      style={[styles.text, { color: theme === 'dark'? colors.WHITE: colors.GRAYDARK }]}
                  >{tip?.content}</Text>
                  </ScrollView>
            <View style ={styles.containerImg}>
            <FastImage
                source={{uri: tip?.image}}
                style = {styles.img}
                resizeMode={FastImage.resizeMode.cover}
                  
            />  
            </View>          
        </View>
        <View style = {styles.containerRecipes}>
        <View style = {styles.containerTitleRecipe}>
            <Text style = {[styles.textTitle, { color: theme === 'dark'? colors.WHITE: colors.GRAYDARK }]}>Dishes</Text>
            <Text 
                style = {styles.textmore}
                onPress={() => {navigation.navigate('FoodCategories')}}      
            >See all</Text>
          </View>
          <View style = {styles.containerSlider}>
            <Section
              list={recipes}
              text="No dishes found"
              renderItem={renderRecipe}
              itemWidth={widthScreen * 0.5}
            />
            </View>
          </View>
        <View style = {styles.containerWorkout}>
        <View style = {styles.containerTitleWorkout}>
            <Text style = {[styles.textTitle, { color: theme === 'dark'? colors.WHITE: colors.GRAYDARK }]}>Workout</Text>
            <Text 
                style = {styles.textmore}
                onPress={() => {navigation.navigate('WorkoutCategories')}}    
            >See all</Text>
          </View>
          <View style = {styles.containerSliderW}>
            <LevelFilter value={level} onChange={setLevel} stylesContainer={styles.containerFilter} />
            <Section
              list={workouts}
              text="No workouts found"
              renderItem={renderWorkout}
              itemWidth={widthScreen * 0.85}
            />
            </View>
          </View>
          <View style = {styles.containerExercise}>
            <View style = {styles.containerTitleRecipe}>
                <Text style = {[styles.textTitle, { color: theme === 'dark'? colors.WHITE: colors.GRAYDARK }]}>Exercise</Text>
                <Text 
                    style = {styles.textmore}
                    onPress={() => {navigation.navigate('ExerciseCategories')}}      
                >See all</Text>
            </View>
            <View style = {styles.containerExerciseSlider}>
            <Section
                list={exercises}
                text="No exercises found"
                renderItem={renderExercise}
                itemWidth={widthScreen * 0.88}
            />
            </View>
          </View>
        </ScrollView>
        <TrackExerciseModal
            isVisible={itemEx !== null}
            name={itemEx?.Name}
            getCalories={() => itemEx.Calories}
            onClose={() => setItemEx(null)}
        />
        {premiumModal}
    </SafeAreaView>
  )
}

export default HomeScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.BG,
    },
    containerlight: {
        flex: 1,
        backgroundColor: colors.WHITE,
    },
    containerHeader: {
        flex:1,
        justifyContent: 'center',
    },
    containerBody: {
        flex:1,
        marginTop:heightScreen * 0.025,
        width: widthScreen,
        height: heightScreen * 0.2,
        borderTopRightRadius: 90,
        borderBottomRightRadius: 90,
        padding: 15,
        paddingRight:120
    },
    img: {
        width: widthScreen * 0.26,
        height: widthScreen * 0.31,
        borderRadius: 100,
    },
    containerImg: {
        position: 'absolute',
        width: widthScreen * 0.28,
        height: widthScreen * 0.33,
        marginTop: heightScreen * 0.025,
        left: widthScreen * 0.7,
        alignSelf: 'flex-end',
        borderRadius: 100,
        borderColor: colors.MAIN,
        borderWidth: 4,
    },
    scrolltext: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    containerTitle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    texttitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.MAIN,
    },
    iconBulb:{
        bottom: 5,
        marginRight: widthScreen * 0.2,
    },
    textdate: {
        fontSize: 13,
        color: colors.MAIN,
        fontWeight: 'bold',
        right: widthScreen * 0.16,
    },
    texttip: {
        fontSize: 13,
        fontWeight: 'bold',
        color: colors.WHITE,
        marginBottom: heightScreen * 0.01,
    },
    text: {
        fontSize: 15,
        color: colors.WHITE,
        fontWeight: '600',
        lineHeight: 25,
        alignContent: 'flex-start',
        overflow: 'hidden',
    },
    containerRecipes: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    containerWorkout: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    containerTitleRecipe: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: heightScreen * 0.03,
        marginHorizontal: widthScreen * 0.05,
    },
    containerTitleWorkout: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: heightScreen * 0.03,
        marginHorizontal: widthScreen * 0.05,
    },
    textTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.WHITE,
    },
    textmore: {
        fontSize: 17,
        color: colors.MAIN,
        fontWeight: 'bold',
    },
    containerSlider: {
        flex: 1,
        marginRight:10,
        marginTop: heightScreen * 0.02,
        marginHorizontal: widthScreen * 0.04,
        borderRadius: 20,
    },
    containerSliderW: {
        flex: 1,
        marginTop: heightScreen * 0.02,
        borderRadius: 20,
        right: widthScreen * 0.035,
    },
    containerFilter: {
        marginBottom: heightScreen * 0.02,
        marginLeft: heightScreen * 0.03,
    },
    loading: {
        width: 50,
        height: 50,
        alignSelf: 'center',
    },
    containerExercise: {
        flex: 1,
        justifyContent: 'space-between',
    },
    containerExerciseSlider: {
        flex: 1,
        marginTop: heightScreen * 0.02,
        paddingBottom: heightScreen * 0.02,
    },
})
