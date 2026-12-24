import { FlatList, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useMemo, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import ButtonBack from '../../components/ButtonBack'
import FastImage from 'react-native-fast-image'
import Button from '../../components/Button'
import Accordion from 'react-native-collapsible/Accordion'
import CardDaysMeal from '../../components/CardDaysMeal'
import CardMeal from '../../components/CardMeal'
import { checkPlanMeal, createPlanMeal, deleteMealPlan } from '../../api/Plan'
import useJoinPlan from '../../hooks/useJoinPlan'

// Spoonacular gives one day, or a week with the names of the days. The API
// wants Day1, Day2 and so on.
const toDays = (item, period) => {
    const list = period === 'day' ? [item] : Object.values(item?.week ?? {});
    return Object.fromEntries(list.map((day, index) => [`Day${index + 1}`, day]));
};

const MealPlanDetail = ({navigation, route}) => {
    const { item, dataDatePress } = route.params;
    const [activeSections, setActiveSections] = useState([]);
    const days = useMemo(() => toDays(item, dataDatePress), [item, dataDatePress]);
    const dayKeys = Object.keys(days);
    const { join, joinModal } = useJoinPlan({
        checkPlan: checkPlanMeal,
        deletePlan: deleteMealPlan,
        createPlan: (id) => createPlanMeal(id, days),
    });

    const total = (nutrient) => Math.floor(
        Object.values(days).reduce((sum, day) => sum + (day?.nutrients?.[nutrient] ?? 0), 0)
    );

    const renderHeader = (section, index, isActive) => (
        <CardDaysMeal
            day={section.slice(3)}
            minutes={(days[section].meals ?? []).reduce((sum, meal) => sum + (meal.readyInMinutes ?? 0), 0)}
            num={Math.floor(days[section].nutrients?.calories ?? 0)}
            onActive={isActive}
        />
    );

    const renderContent = (section) => (
        <FlatList
            data={days[section].meals}
            renderItem={({ item: meal }) => <CardMeal item={meal} />}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(meal, index) => String(index)}
        />
    );

  return (
    <SafeAreaView style = {styles.container}>
      <ScrollView>
        <View style = {styles.containerHeader}>
                <ButtonBack
                    name='chevron-back'
                    size={28}
                    onPress={() => navigation.goBack()}
                />
                <Text style = {{fontSize: 20, fontWeight: 'bold', color: colors.WHITE, alignSelf:'center', marginLeft:widthScreen * 0.27}}>Meal</Text>
        </View>
        <View style = {{flexDirection:'row'}}>
        <FastImage
            source={require('../../assets/images/meal-icon.png')}
            style={{width:widthScreen * 0.11, height:heightScreen * 0.05, marginTop:heightScreen * 0.05, marginLeft:widthScreen * 0.05}}
        />
          <Text style={styles.title}>Plan to make your health changing!</Text></View>
          <Text style={styles.subtitle}>Discover the magic of our carefully curated meal plan, crafted to fuel your body and enhance your overall well-being.</Text>
        <View style = {{flexDirection:'row', marginTop: heightScreen * 0.02, alignSelf:'center'}}>
            <Text style = {{fontSize:20, color:colors.WHITE, fontWeight:'600'}}>Woohoo!</Text>
            <FastImage
                source={require('../../assets/typeworkout/rocket.png')}
                style={{width:widthScreen * 0.07, height:heightScreen * 0.03, marginLeft:widthScreen * 0.02}}
            />
            <Text style = {{fontSize:20, color:colors.WHITE, fontWeight:'600', marginLeft:widthScreen * 0.02}}>Are you ready?</Text>
        </View>
        <Button
            title = {"Join a meal plan"}
            stylesContainer = {styles.button}
            stylesTitle={styles.titleButton}
            onPress = {join}
            />
        <View style = {styles.containerTitlePlan}>
            <FastImage
                source={require('../../assets/images/chartCalories.png')}
                style={{width:widthScreen * 0.17, height:widthScreen * 0.17}}
            />
            <View style = {{alignSelf:'center'}}>
                <Text style = {{color:colors.WHITE, fontSize:17, fontFamily:'Poppins', fontWeight:'500'}}>
                    {total('calories')} Calories in {dayKeys.length} {dayKeys.length === 1 ? 'day' : 'days'}</Text>
                <Text style = {{color:colors.WHITE, fontSize:15, fontFamily:'Poppins', fontWeight:'500'}}>{total('carbohydrates')}g Carbs, {total('fat')}g Fat, {total('protein')}g Protein</Text>
            </View>
        </View>
        <View>
        <Accordion
            sections={dayKeys}
            activeSections={activeSections}
            renderHeader={renderHeader}
            renderContent={renderContent}
            onChange={setActiveSections}
            containerStyle={{ marginTop:heightScreen * 0.01 }}
            underlayColor='transparent'
            touchableComponent={TouchableOpacity}
            sectionContainerStyle={{ marginTop:heightScreen * 0.01}}
        />
        </View>
      </ScrollView>
      {joinModal}
    </SafeAreaView>
  )
}

export default MealPlanDetail

const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor: colors.BG
    },
    containerHeader: {
        flexDirection: 'row',
        marginHorizontal: widthScreen * 0.05,
        alignItems: 'center',
    },
    title: {
        fontSize: 23,
        fontFamily: 'Poppins-Bold',
        color: colors.WHITE,
        marginTop: heightScreen * 0.035,
        marginLeft: widthScreen * 0.05,
        width: widthScreen * 0.8
    },
    subtitle: {
        marginLeft: widthScreen * 0.05,
        color: colors.GRAYLIGHT,
        marginTop: heightScreen * 0.02,
        fontSize: 16.5,
        fontFamily: 'Poppins'
    },
    button: {
        width: widthScreen * 0.9,
        height: heightScreen * 0.055,
        marginTop: heightScreen * 0.02,
    },
    titleButton: {
        fontSize: 20,
        fontWeight:'700'
    },
    containerTitlePlan:{
        flexDirection:'row',
        marginTop:heightScreen * 0.03,
        marginHorizontal: widthScreen * 0.05,
    }
})
