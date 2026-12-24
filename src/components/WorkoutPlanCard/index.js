import { Alert, AppState, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import Ionicons from 'react-native-vector-icons/Ionicons'
import { updateStatusPlan } from '../../api/Plan'
import { apiErrorMessage } from '../../api/errors'
import AsyncStorage from '@react-native-async-storage/async-storage'

const TYPES = {
    none: 'play',
    done: 'submit',
    working: 'pause',
    running: 'playafterpause',
    success: 'success',
};

// While an exercise runs, storage holds when it was started and how many seconds
// were left at that moment. Counting from there stays right when the app was in
// the background or closed.
const startedKey = (id) => `TimeRemaining${id}`;
const secondsKey = (id) => `TimeCurrent${id}`;

async function readSecondsLeft(id, total, running) {
    const [started, seconds] = await Promise.all([
        AsyncStorage.getItem(startedKey(id)),
        AsyncStorage.getItem(secondsKey(id)),
    ]);
    const left = seconds === null ? total : Number(seconds);
    const elapsed = running && started !== null ? (Date.now() - Number(started)) / 1000 : 0;
    return Math.min(total, Math.max(0, Math.floor(left - elapsed)));
}

const WorkoutPlanCard = ({ item, submitCountdown, isVisibleButton}) => {
    const id = item?.Id;
    const total = (item?.Minutes ?? 0) * 60;
    const [type, setType] = useState(TYPES[item?.Status] ?? 'play');
    // null until it has been read from storage
    const [countdown, setCountdown] = useState(null);
    const [saving, setSaving] = useState(false);
    const isCounting = type === 'pause';

    useEffect(() => {
        if (!isCounting && type !== 'playafterpause') {
            return;
        }
        let mounted = true;
        const refresh = async () => {
            const left = await readSecondsLeft(id, total, isCounting);
            if (mounted) {
                setCountdown(left);
            }
        };
        refresh();
        if (!isCounting) {
            return () => {
                mounted = false;
            };
        }
        const timer = setInterval(refresh, 1000);
        const subscription = AppState.addEventListener('change', (state) => {
            if (state === 'active') {
                refresh();
            }
        });
        return () => {
            mounted = false;
            clearInterval(timer);
            subscription.remove();
        };
    }, [id, total, type, isCounting]);

    useEffect(() => {
        if (!isCounting || countdown !== 0) {
            return;
        }
        setType('submit');
        AsyncStorage.multiRemove([startedKey(id), secondsKey(id)]).catch(() => {});
        // Failing is harmless: the exercise can be submitted anyway.
        updateStatusPlan(id, 'done').catch((err) => console.log(err.message));
    }, [id, countdown, isCounting]);

    const formatTime = (time) => {
        const minutes = Math.floor(time / 60);
        const seconds = time % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    const changeStatus = async (status, next, beforeChange) => {
        setSaving(true);
        try {
            await updateStatusPlan(id, status);
            await beforeChange();
            setType(next);
        } catch (err) {
            Alert.alert('Something went wrong', apiErrorMessage(err, 'Could not update the exercise. Please try again.'));
        } finally {
            setSaving(false);
        }
    }

    const playCountdown = () => changeStatus('working', 'pause', async () => {
        setCountdown(total);
        await AsyncStorage.multiSet([[secondsKey(id), String(total)], [startedKey(id), String(Date.now())]]);
    });

    const playAfterPauseCountdown = () => changeStatus('working', 'pause', () =>
        AsyncStorage.setItem(startedKey(id), String(Date.now())));

    const pauseCountdown = () => changeStatus('running', 'playafterpause', async () => {
        const left = await readSecondsLeft(id, total, true);
        await AsyncStorage.setItem(secondsKey(id), String(left));
        await AsyncStorage.removeItem(startedKey(id));
    });

    // Only a tracked exercise is finished: otherwise it would be lost.
    const submit = async () => {
        setSaving(true);
        try {
            if (await submitCountdown()) {
                setType('success');
                await updateStatusPlan(id, 'success');
            }
        } catch (err) {
            Alert.alert('Something went wrong', apiErrorMessage(err, 'Your exercise was tracked, but the plan could not be updated.'));
        } finally {
            setSaving(false);
        }
    }

    return (
    <View style={styles.container}>
        <View style = {styles.header}>
            <View style = {styles.minutes}>
            {type === 'play'?
            <Text style = {{ fontSize:35, fontFamily:'Poppins-Bold', color:colors.BG, marginTop:10 }}>{item?.Minutes}</Text>:
            type === 'pause'?
            <Text style = {{ fontSize:25, fontFamily:'Poppins-Bold', color:colors.BG, marginTop:10 }}>{formatTime(countdown ?? 0)}</Text>:
            type === 'playafterpause'?
            <Text style = {{ fontSize:25, fontFamily:'Poppins-Bold', color:colors.BG, marginTop:10 }}>{formatTime(countdown ?? 0)}</Text>:
            type === 'submit'?
            <Text style = {{ fontSize:25, fontFamily:'Poppins-Bold', color:colors.BG, marginTop:10 }}>{formatTime(0)}</Text>:
            type === 'success'?
            <Text style = {{ fontSize:35, fontFamily:'Poppins-Bold', color:colors.BG, marginTop:10 }}>{item?.Minutes}</Text>:null
            }
                <Text style = {{fontSize:15, fontFamily:'Poppins', color:colors.BG, fontWeight:'500'}}>Minutes</Text>
            </View>
            {isVisibleButton? null 
            :type === 'play' ?
            <TouchableOpacity style = {styles.icon} onPress ={playCountdown} disabled={saving} accessibilityRole="button" accessibilityLabel="Start exercise">
                  <Ionicons name={'ios-play-outline'} size={35} color={colors.BG} style={{marginLeft:heightScreen * 0.02}} />
            </TouchableOpacity>:
            type === 'playafterpause'?
            <TouchableOpacity style = {styles.icon} onPress ={playAfterPauseCountdown} disabled={saving} accessibilityRole="button" accessibilityLabel="Continue exercise">
                  <Ionicons name={'ios-play-outline'} size={35} color={colors.BG} style={{marginLeft:heightScreen * 0.02}} />
            </TouchableOpacity>:
            type === 'pause'?
            <TouchableOpacity style = {styles.icon} onPress ={pauseCountdown} disabled={saving} accessibilityRole="button" accessibilityLabel="Pause exercise">
                  <Ionicons name={'ios-pause-outline'} size={35} color={colors.BG} style={{marginLeft:heightScreen * 0.02}} />
            </TouchableOpacity>:
            type === 'submit'?
            <TouchableOpacity style = {styles.icon} onPress ={submit} disabled={saving} accessibilityRole="button" accessibilityLabel="Submit exercise">
                <Ionicons name={'ios-add-circle-outline'} size={38} color={colors.MAIN} style={{marginLeft:heightScreen * 0.02}} />
            </TouchableOpacity>:
            type === 'success'?
            <View style = {styles.icon}>
                  <Ionicons name={'ios-checkmark-circle-outline'} size={35} color={'#138636'} style={{marginLeft:heightScreen * 0.02}} />
            </View>:null
            }
        </View>
        <View style= {styles.containerTitle}>
        <Text
            numberOfLines={2}
              style={styles.texttitle}>{item?.ExerciseName}</Text>   
        </View>
        <View style = {styles.containerReps}>
            <Text style = {styles.textReps}>
            {item?.Sets} Sets
            </Text>
        </View>
        <View style = {[styles.containerReps, {marginTop: heightScreen * 0.005, width: widthScreen * 0.25}]}>
            <Text style = {styles.textReps}>
            {item?.Reps} Reps
            </Text>
        </View>
        <View style = {styles.calories}>
              <Text style={styles.textcalories}>{item?.TotalCalories} calories</Text>
        </View>
    </View>
  )
}

export default WorkoutPlanCard

const styles = StyleSheet.create({
    container: {
        width: widthScreen * 0.4,
        height: heightScreen * 0.27,
        backgroundColor: '#FCFBF4',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.GRAYLIGHT,
        marginRight: widthScreen * 0.03,
        marginTop: heightScreen * 0.03,
        alignItems: 'center',
        padding: heightScreen * 0.005,
    },
    header: {
        width: widthScreen * 0.35,
        height: heightScreen * 0.08,
        flexDirection: 'row',
    },
    minutes: {
        width: widthScreen * 0.19,
        height: heightScreen * 0.07,
        alignItems: 'center',
        justifyContent: 'center',
    },
    icon: {
        height: heightScreen * 0.08,
        alignItems: 'center',
        justifyContent: 'center',
    },
    containerReps: {
        width: widthScreen * 0.2,
        height: heightScreen * 0.03,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: colors.BG,
        marginTop: heightScreen * 0.01,
    },
    textReps: {
        fontSize: 13,
        fontFamily: 'Poppins',
        fontWeight: '500',
    },
    containerTitle: {
      height: heightScreen * 0.06,
      width: widthScreen * 0.35, 
      alignItems: 'center',
      justifyContent: 'center',
    },
    texttitle: {
        fontSize: 15,
        fontFamily: 'Poppins',
        fontWeight: '500',
        alignSelf: 'flex-start',
        marginLeft: widthScreen * 0.02,
        width: widthScreen * 0.35,
        marginTop: heightScreen * 0.01,
    },
    calories: {
        width: widthScreen * 0.3,
        height: heightScreen * 0.032,
        borderWidth: 2,
        borderColor: colors.BG,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: heightScreen * 0.005,
    },
    textcalories: {
        fontSize: 13,
        fontFamily: 'Poppins',
        fontWeight: "500",
    }
})