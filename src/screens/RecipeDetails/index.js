import { Alert, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import React, { useCallback, useContext, useEffect, useState } from 'react'
import FastImage from 'react-native-fast-image'
import { colors, heightScreen, widthScreen } from '../../utility'
import { useNavigation } from '@react-navigation/native'
import Ionicons from 'react-native-vector-icons/Ionicons';
import ButtonBack from '../../components/ButtonBack';
import ListMessage from '../../components/ListMessage';
import Modal from "react-native-modal";
import Lottie from 'lottie-react-native'
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import Ingredients from '../../components/Ingredients';
import Recipe from '../../components/Recipe';
import Nutritions from '../../components/Nutritions';
import { Button } from '@rneui/themed';
import { addTrackingRecipe, getRecipesByIDs } from '../../api/Recipes';
import { apiErrorMessage, userError } from '../../api/errors';
import { AuthContext } from '../../context/AuthContext';
import { useDispatch, useSelector } from 'react-redux';
import { addFoodFav, deleteFoodFav, getFoodFavIds } from '../../redux/action/favorites/foodRequests';
import { addTrackingPoint } from '../../api/Tracking';
import { updateStatusMealPlan } from '../../api/Plan';
import ModalRanking from '../../components/ModalRanking';

// The API's numbers for breakfast, lunch and dinner.
const mealAt = (hour) => hour < 12 ? 0 : hour < 18 ? 1 : 2;

const Tab = createMaterialTopTabNavigator();
const RecipeDetails = ({ route }) => {
  // item may only have an id and a title. type is the id of the meal when this
  // recipe is part of the user's meal plan.
  const { item, type } = route.params;
  const id = item?.id;
  const { userID } = useContext(AuthContext);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  // The complete recipe, or null until it is loaded.
  const [recipe, setRecipe] = useState(item?.nutrition ? item : null);
  const [error, setError] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [dataRank, setDataRank] = useState(null);
  const favorite = useSelector((state) => state.food.food.find(({ RecipeId }) => RecipeId === id));
  const shown = recipe ?? item;

  const loadRecipe = useCallback(async () => {
    setError(null);
    try {
      const { data } = await getRecipesByIDs(id);
      if (!data?.[0]) {
        throw userError('This recipe is not available any more.');
      }
      setRecipe(data[0]);
    } catch (err) {
      setError(err);
    }
  }, [id]);

  const isComplete = recipe !== null;
  useEffect(() => {
    if (!isComplete) {
      loadRecipe();
    }
  }, [isComplete, loadRecipe]);

  useEffect(() => {
    getFoodFavIds(dispatch, userID).catch((err) => console.log('Could not load the favorites:', err.message));
  }, [dispatch, userID]);

  const toggleFavorite = async () => {
    setSavingFavorite(true);
    try {
      if (favorite) {
        await deleteFoodFav(dispatch, favorite.UserFavoritesId);
      } else {
        await addFoodFav(dispatch, userID, id);
      }
    } catch (err) {
      Alert.alert('Something went wrong', apiErrorMessage(err, 'Could not update your favorites. Please try again.'));
    } finally {
      setSavingFavorite(false);
    }
  };

  const trackFood = async () => {
    const amountOf = (name) => Math.round(
      recipe.nutrition?.nutrients?.find((nutrient) => nutrient.name === name)?.amount ?? 0
    );
    setTracking(true);
    try {
      await addTrackingRecipe(
        userID,
        mealAt(new Date().getHours()),
        recipe.title,
        amountOf('Calories'),
        amountOf('Carbohydrates'),
        amountOf('Fat'),
        amountOf('Protein'),
      );
    } catch (err) {
      setTracking(false);
      Alert.alert('Something went wrong', apiErrorMessage(err, 'Your meal was not tracked. Please try again.'));
      return;
    }
    if (type !== undefined) {
      // The meal is tracked already, it only misses its check mark in the plan.
      await updateStatusMealPlan(type, 'success').catch((err) => console.log('Could not update the plan:', err.message));
    }
    const newRank = await addTrackingPoint(userID);
    setTracking(false);
    if (newRank) {
      setDataRank(newRank);
    } else {
      setModalVisible(true);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style= {styles.statusbar}>
        <ButtonBack
          onPress={() => navigation.goBack()}
          name = 'chevron-back'
        />
        <View style = {{flexDirection:'row'}}>
        <Button
          loading={tracking}
          disabled={!recipe}
          disabledStyle={{ backgroundColor: colors.BACK, opacity: 0.5 }}
          accessibilityLabel="Track this meal"
          icon={{
              name: 'add',
              size: 28,
              color: 'white',
          }}
          radius={100}
          iconContainerStyle={{alignSelf: 'center', justifyContent: 'center', alignItems: 'center', width: widthScreen * 0.12, height: heightScreen * 0.0554}}
          loadingProps={{
            size: 'small',
            color: colors.MAIN,
          }}
          buttonStyle={{
            backgroundColor: colors.BACK,
            borderColor: 'transparent',
            borderWidth: 0,
            height: heightScreen * 0.0554,
          }}
          style={{ width: widthScreen * 0.12 }}
          size={'sm'}
          onPress={trackFood}
        />
        <Button
          loading={savingFavorite}
          accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
          icon={{
              name: favorite ? 'heart' : 'heart-outline',
              size: 28,
              color: 'white',
              type: 'ionicon'
          }}
          radius={100}
          iconContainerStyle={{alignSelf: 'center', justifyContent: 'center', alignItems: 'center', width: widthScreen * 0.12, height: heightScreen * 0.0554}}
          loadingProps={{
            size: 'small',
            color: colors.MAIN,
          }}
          buttonStyle={{
            backgroundColor: colors.BACK,
            borderColor: 'transparent',
            borderWidth: 0,
            height: heightScreen * 0.0554,
          }}
          style={{ width: widthScreen * 0.12, marginLeft: widthScreen * 0.02 }}
          size={'sm'}
          onPress={toggleFavorite}
        />
        </View>
      </View>
    <View style = {styles.title}>
        <Text style={styles.titlename}>{shown?.title}</Text>
        <View style={{
          flexDirection: "row",
          justifyContent: 'space-between',
          width: widthScreen * 0.35,
          alignItems: 'center',
          marginRight: widthScreen * 0.41,
          marginTop: heightScreen * 0.02
        }}>
          <Ionicons
            name="time-outline"
            size={20}
            color={colors.MAIN}
            style = {{marginHorizontal:5}}
          />
          <Text style={{ color: colors.WHITE, fontSize: 16, fontFamily: "Poppins-Bold", fontWeight: "400", marginRight:10}}>{shown?.readyInMinutes ?? '-'} min</Text>
          <Ionicons
            name="ios-happy-outline"
            size={20}
            color={colors.MAIN}
            style = {{marginHorizontal:5}}
          />
            <Text style={{ color: colors.WHITE, fontSize: 16, fontFamily: "Poppins-Bold", fontWeight: "400", marginRight:10 }}>{shown?.healthScore ?? '-'}%</Text>
            <Ionicons
            name="ios-body-outline"
            size={20}
            color={colors.MAIN}
            style = {{marginHorizontal:5}}
          />
          <Text style={{ color: colors.WHITE, fontSize: 16, fontFamily: "Poppins-Bold", fontWeight: "400", marginRight:10 }}>{shown?.servings ?? '-'} {shown?.servings === 1 ? 'Person' : 'People'}</Text>
        </View>
        </View>
      <FastImage
        source={{ uri: shown?.image }}
        resizeMode= {FastImage.resizeMode.cover}
          style={{
          width: widthScreen * 0.9,
          height: heightScreen * 0.28,
          alignSelf: 'center',
          marginTop: heightScreen * 0.03,
          borderRadius: 30
        }}
        />
        <View style={{ flex: 1, marginTop: 10, backgroundColor:colors.BG }}>
        {!recipe ? (error
          ? <View>
              <ListMessage error={error} />
              <Text style={styles.retry} onPress={loadRecipe} accessibilityRole="button">Try again</Text>
            </View>
          : <Lottie
              source={require('../../assets/lottie/97930-loading.json')}
              autoPlay
              loop
              style={{ width: 50, height: 50, alignSelf: 'center' }}
            />
        ) : <Tab.Navigator
          screenOptions={{
            tabBarLabelStyle: { fontSize: 15, fontFamily: "Poppins-Bold", fontWeight: "500", color: colors.WHITE, textTransform: 'none', },
            tabBarStyle: { backgroundColor: colors.BG, height: heightScreen * 0.05 },
            tabBarIndicatorStyle: { backgroundColor: colors.MAIN, height: heightScreen * 0.005, width: widthScreen * 0.07, marginLeft: widthScreen * 0.13, borderRadius: 10 },
            tabBarActiveTintColor: colors.MAIN,
            tabBarInactiveTintColor: colors.MAIN,
          }}
            >
            <Tab.Screen name="Ingredients" component={Ingredients} initialParams={{data: recipe}} />
            <Tab.Screen name="Recipe" component={Recipe} initialParams={{data: recipe}} />
            <Tab.Screen name="Nutritions" component={Nutritions} initialParams={{data: recipe}}/>
        </Tab.Navigator>}
        </View>
          <Modal 
            animationIn="zoomIn"
            animationOut="zoomOut"
            animationInTiming={800}
            isVisible={isModalVisible}>
            <View style={styles.modal}>
              <Text style = {styles.textTracking}>Tracking Successful!</Text>
              <Lottie 
                source={require('../../assets/lottie/91001-success.json')} 
                autoPlay 
                loop ={false}
                duration={900}
                style={{height: 80, width: 80, marginVertical: heightScreen * 0.01}}
              />
              <Button
                style={styles.buttonModal}
                title="Continue Tracking"
                type="solid"
                buttonStyle={{
                  backgroundColor: colors.MAIN,
                  borderRadius: 20
                }}
                titleStyle={{fontFamily: 'Poppins-Bold', fontSize: 15, fontWeight: 'bold'}}
                onPress={() => setModalVisible(false)} />
            </View>
          </Modal>
          <ModalRanking isVisible={dataRank !== null} onPressButton={() => setDataRank(null)} item={dataRank}/>
    </SafeAreaView>
  )
}

export default RecipeDetails

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.BG,
    justifyContent: 'center',
  },
  statusbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: widthScreen * 0.05
  },
  title: {
    alignItems: 'center',
  },
  titlename: {
    textAlign: 'center',
    marginTop: heightScreen * 0.01,
    width: widthScreen * 0.7,
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    fontWeight: 'bold',
    color: colors.WHITE,
    lineHeight: 30,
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
    marginTop:heightScreen * 0.02,
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    fontWeight: 'bold',
    color: colors.MAIN,
  },
  retry: {
    marginTop: heightScreen * 0.02,
    alignSelf: 'center',
    fontSize: 16,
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
  }
})
