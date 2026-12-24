import { FlatList, StyleSheet, View } from 'react-native'
import React, { useCallback, useContext, useState } from 'react'
import { colors, heightScreen } from '../../utility'
import { AuthContext } from '../../context/AuthContext';
import { getAllWorkoutFav } from '../../api/Favorites';
import LevelFilter from '../../components/LevelFilter';
import ListMessage from '../../components/ListMessage';
import WorkoutItem from '../../components/WorkoutItem';
import { useFocusEffect } from '@react-navigation/native';
import AnimatedLottieView from 'lottie-react-native';
import useOpenWorkout from '../../hooks/useOpenWorkout';

const WorkoutFav = () => {
    const { userID } = useContext(AuthContext);
    const { openWorkout, premiumModal } = useOpenWorkout();
    // null until loaded
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [level, setLevel] = useState('Beginner');

    const changeLevel = (next) => {
        if (next !== level) {
            setLevel(next);
            setData(null);
        }
    };

    useFocusEffect(useCallback(() => {
        let current = true;
        getAllWorkoutFav(userID, level)
            .then((workouts) => {
                if (current) {
                    setData(workouts);
                    setError(null);
                }
            })
            .catch((err) => {
                if (current) {
                    setData((previous) => previous ?? []);
                    setError(err);
                }
            });
        return () => {
            current = false;
        };
    }, [userID, level]));

    return (
        <View style={styles.container}>
            <LevelFilter value={level} onChange={changeLevel} stylesContainer={styles.containerFilter} />
            {data === null?
                <AnimatedLottieView
                    source={require('../../assets/lottie/8707-loading.json')}
                    autoPlay
                    loop
                    style={{ alignSelf: 'center', height: 150, width: 150 }}    
                /> :
                <FlatList
                showsVerticalScrollIndicator={false}
                style={{ marginTop:20, alignSelf: 'center' }}
                data={data}
                keyExtractor={(item) => String(item.Id)}
                ListEmptyComponent={<ListMessage error={error} text="You don't have any favorite workouts at this level yet" />}
                renderItem={({ item }) => (
                    <View style={styles.containerItem}>
                        <WorkoutItem item={item} onPress={() => openWorkout(item)} />
                    </View>
                )}
            />
            }
            {premiumModal}
        </View>
    )
}

export default WorkoutFav

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.BG,
    },
    containerFilter: {
        marginTop: heightScreen * 0.02,
    },
    containerItem: {
        marginVertical: heightScreen * 0.012,
    }
})
