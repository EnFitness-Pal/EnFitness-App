import { FlatList, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useCallback, useContext, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import ButtonBack from '../../components/ButtonBack'
import CreatePlan from '../../components/CreatePlan'
import FastImage from 'react-native-fast-image'
import Timeline from 'react-native-timeline-flatlist'
import MealCard from '../../components/MealCard'
import ListMessage from '../../components/ListMessage'
import { AuthContext } from '../../context/AuthContext'
import { useFocusEffect } from '@react-navigation/native'
import Button from '../../components/Button'
import AnimatedLottieView from 'lottie-react-native'
import { getPlanMeal } from '../../api/Plan'

const MealPlan = ({navigation}) => {
    const { userID } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [plan, setPlan] = useState(null);
    const [error, setError] = useState(null);
    const [day, setDay] = useState('Day1')

    useFocusEffect(useCallback(() => {
        let current = true;
        getPlanMeal(userID)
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

    const days = Object.keys(plan ?? {}).filter((key) => key.startsWith('Day') && plan[key]);
    const shownDay = days.includes(day) ? day : days[0];
    const shown = plan?.[shownDay];

    const renderDetail = (rowData) => {
            return (
                <View style = {{flex:1}}>
                    <Text style={styles.titlePlan}>{rowData?.title}</Text>
                    <MealCard
                        title={rowData?.TitleMeal}
                        image={`https://spoonacular.com/recipeImages/${rowData?.SpoonAccularId}-556x370.${rowData?.ImageType}`}
                        serving={rowData?.Servings}
                        minutes={rowData?.ReadyInMinutes}
                        stylesContainer={{marginTop: heightScreen * 0.02, marginRight:widthScreen * 0.04}}
                        item={rowData}
                    />
                </View>
            )
        }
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
            <Text style = {styles.title}>Meal Plan</Text>
            </View>
            <CreatePlan
                onPress={() => navigation.navigate('MealPlanner')}
                text = {'Build a meal plan for your daily or week!'}
                image={require('../../assets/images/mealplan.png')}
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
            <Text style = {styles.textplan}>See your meal plan</Text>
        </View>
        {loading ? <AnimatedLottieView
                source={require('../../assets/lottie/97930-loading.json')}
                autoPlay
                loop
                style={{ width: 50, height: 50, alignSelf: 'center' }}
                  />:
        days.length > 0?
        <View>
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
        <View style = {styles.containerTitlePlan}>
            <FastImage
                source={require('../../assets/images/chartCalories.png')}
                style={{width:widthScreen * 0.17, height:widthScreen * 0.17}}
            />
            <View style = {{alignSelf:'center'}}>
                <Text style = {{color:colors.WHITE, fontSize:17, fontFamily:'Poppins', fontWeight:'500'}}>
                    {Math.floor(shown?.Calories ?? 0)} Calories</Text>
                <Text style = {{color:colors.WHITE, fontSize:15, fontFamily:'Poppins', fontWeight:'500'}}>{Math.floor(shown?.Carbohydrates ?? 0)}g Carbs, {Math.floor(shown?.Fat ?? 0)}g Fat, {Math.floor(shown?.Protein ?? 0)}g Protein</Text>
            </View>
        </View>
        <View>
        <Timeline
            data={shown?.MealPlan ?? []}
            isUsingFlatlist={false}
            showTime={false}
            style={{marginTop:heightScreen * 0.02, left: widthScreen * 0.05}}
            lineColor={colors.SILVER}
            circleSize={heightScreen *  0.04}
            lineWidth={3}
            innerCircle={'icon'}
            renderDetail={renderDetail}
            renderFullLine={true}
        />
        </View>
        </View>:<ListMessage error={error} text="You don't have any meal plan!" />}
        </ScrollView>
    </SafeAreaView>
  )
}

export default MealPlan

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
        marginLeft: widthScreen * 0.21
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
    titlePlan:{
        fontSize:18,
        fontWeight:'bold',
        fontFamily:'Poppins',
        color: colors.WHITE,
        marginLeft:widthScreen * 0.02,
        bottom:widthScreen * 0.015,
    },
    containerDay:{
        height: heightScreen * 0.07,
      },
      containerTitlePlan:{
        flexDirection:'row',
        marginTop:heightScreen * 0.01,
        marginHorizontal: widthScreen * 0.02,
    },
})
