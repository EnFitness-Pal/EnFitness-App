import { FlatList, StyleSheet, View } from 'react-native'
import React, { useCallback, useContext, useEffect, useState } from 'react'
import { colors, heightScreen } from '../../utility'
import { AuthContext } from '../../context/AuthContext';
import Exercise from '../../components/Exercise';
import ListMessage from '../../components/ListMessage';
import TrackExerciseModal from '../../components/TrackExerciseModal';
import { useDispatch, useSelector } from 'react-redux';
import { getAllFav } from '../../redux/action/favorites/favRequests';

const ExerciseFav = () => {
    const { userID } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [itemEx, setItemEx] = useState(null);
    const dispatch = useDispatch();
    const data = useSelector((state) => state.favorite.favorite);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            await getAllFav(dispatch, userID);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [dispatch, userID]);

    useEffect(() => {
        load();
    }, [load]);

  return (
    <View style={styles.container}>
        <FlatList
            showsVerticalScrollIndicator={false}
            style={{ marginTop:20, alignSelf: 'center' }}
            data={data}
            keyExtractor={(item) => String(item.Id)}
            refreshing={loading}
            onRefresh={load}
            ListEmptyComponent={<ListMessage loading={loading} error={error} text="You don't have any favorite exercises yet" />}
            renderItem={({ item }) => (
                <View style={styles.containerItem}>
                    <Exercise item={item} onPress={() => setItemEx(item)} />
                </View>
            )}
        />
        <TrackExerciseModal
            isVisible={itemEx !== null}
            name={itemEx?.Name}
            getCalories={() => itemEx.Calories}
            onClose={() => setItemEx(null)}
        />
    </View>
  )
}

export default ExerciseFav

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.BG,
  },
    containerItem: {
      marginVertical: heightScreen * 0.012,
  },
})
