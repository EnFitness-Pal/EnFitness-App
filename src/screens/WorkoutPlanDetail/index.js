import { FlatList, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import ButtonBack from '../../components/ButtonBack'
import CardDays from '../../components/CardDays'
import Accordion from 'react-native-collapsible/Accordion';
import WorkoutPlanCard from '../../components/WorkoutPlanCard'
import FastImage from 'react-native-fast-image'
import Button from '../../components/Button'
import { checkPlan, createPlan, deletePlan } from '../../api/Plan'
import useJoinPlan from '../../hooks/useJoinPlan'

const WorkoutPlanDetail = ({ route, navigation }) => {
    const { item } = route.params;
    const [activeSections, setActiveSections] = useState([]);
    const { join, joinModal } = useJoinPlan({
        checkPlan,
        deletePlan,
        createPlan: (id) => createPlan(id, item),
    });

    const dayKeys = Object.keys(item).filter((key) => key.startsWith('Day') && Array.isArray(item[key]));
    const total = dayKeys.reduce((sum, key) => sum + item[key].length, 0);

    const renderHeader = (section, index, isActive) => (
        <CardDays 
            day={section.slice(3)}
            numworkout={item[section].length}
            minutes={item[section].reduce((sum, { Minutes }) => sum + (Number(Minutes) || 0), 0)}
            onActive={isActive}
        />
    );

    const renderContent = (section) => (
        <FlatList
            data={item[section]}
            keyExtractor={(exercise, index) => String(index)}
            renderItem={({ item: exercise }) => <WorkoutPlanCard isVisibleButton item={exercise} />}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{marginLeft:widthScreen * 0.05}}
        />
    );

  return (
    <SafeAreaView style = {styles.container}>
        <ScrollView style = {{paddingBottom: 10}}>
        <View style = {styles.containerHeader}>
            <ButtonBack
                name='chevron-back'
                size={28}
                onPress={() => navigation.goBack()}
            />
            <Text style = {{fontSize: 20, fontWeight: 'bold', color: colors.WHITE, alignSelf:'center', marginLeft:widthScreen * 0.23}}>Workout</Text>
        </View>
        <View style = {{flexDirection:'row'}}>
        <FastImage
            source={require('../../assets/typeworkout/exercise.png')}
            style={{width:widthScreen * 0.1, height:heightScreen * 0.05, marginTop:heightScreen * 0.05, marginLeft:widthScreen * 0.05}}
        />
          <Text style={styles.title}>Plan to make your health changing!</Text></View>
          <Text style={styles.subtitle}>Our workout plan designed to help you achieve your fitness goals and transform your body and mind.</Text>
        <View style = {{flexDirection:'row', marginTop: heightScreen * 0.02, alignSelf:'center'}}>
            <Text style = {{fontSize:20, color:colors.WHITE, fontWeight:'600'}}>Woohoo!</Text>
            <FastImage
                source={require('../../assets/typeworkout/rocket.png')}
                style={{width:widthScreen * 0.07, height:heightScreen * 0.03, marginLeft:widthScreen * 0.02}}
            />
            <Text style = {{fontSize:20, color:colors.WHITE, fontWeight:'600', marginLeft:widthScreen * 0.02}}>Are you ready?</Text>
        </View>
        <Button
            title = {"Join a workout plan"}
            stylesContainer = {styles.button}
            stylesTitle={styles.titleButton}
            onPress = {join}
            />
        <View style = {styles.containerBody}>
          <Text style = {{
            color: colors.WHITE,
            fontFamily:'Poppins-Bold',
            marginLeft: widthScreen * 0.05,
            marginTop: heightScreen * 0.04,
            fontSize:15
        }}>{total ===1 ? `${total} WORKOUT`: `${total} WORKOUTS`} IN {dayKeys.length === 1? `${dayKeys.length} DAY`: `${dayKeys.length} DAYS`}</Text>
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
        </View>
        {joinModal}
    </ScrollView>
    </SafeAreaView>
  )
}

export default WorkoutPlanDetail

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.BG,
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
})
