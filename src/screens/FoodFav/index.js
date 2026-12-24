import { FlatList, SafeAreaView, StyleSheet, View } from 'react-native'
import React, { useCallback, useContext, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import { useDispatch, useSelector } from 'react-redux';
import { getAllFoodFav } from '../../redux/action/favorites/foodRequests';
import { AuthContext } from '../../context/AuthContext';
import FoodRecipe from '../../components/FoodRecipe';
import ListMessage from '../../components/ListMessage';
import { useFocusEffect } from '@react-navigation/native';
import AnimatedLottieView from 'lottie-react-native';

const FoodFav = () => {
  const { userID } = useContext(AuthContext);
  const dispatch = useDispatch();
  const recipes = useSelector((state) => state.food.details);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useFocusEffect(useCallback(() => {
    let current = true;
    getAllFoodFav(dispatch, userID)
      .then(() => current && setError(null))
      .catch((err) => current && setError(err))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [dispatch, userID]));

  const renderItem = ({ item, index }) => {
        return (
            <View style={styles.containerItem}>
                <FoodRecipe
                    item={item} index={index} />
            </View>
        )
    }

  return (
    <SafeAreaView style = {styles.container}>
    <View style={[styles.containerBody,{ marginHorizontal: recipes.length !== 1 ? 0: widthScreen * 0.05, alignItems: recipes.length !== 1 ? 'center': null}]}>
    {loading && recipes.length === 0 ? <AnimatedLottieView
          source={require('../../assets/lottie/97930-loading.json')}
          autoPlay
          loop
          style={{ width: 150, height: 150, alignSelf: 'center', marginTop: heightScreen * 0.07 }}
        /> :
          <FlatList
            numColumns={2}
            data={recipes}
            renderItem={renderItem}
            keyExtractor={(item) => String(item.id)}
            ListEmptyComponent={<ListMessage error={error} text="You don't have any favorite dishes yet" />}
            columnWrapperStyle={{justifyContent: 'space-between'}}
            showsVerticalScrollIndicator={false}
            maxToRenderPerBatch={10}
            windowSize={10}
        />}
    </View>
    </SafeAreaView>
  )
}

export default FoodFav

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.BG,
    },
    containerBody: {
        flex: 1,
        marginTop: heightScreen * 0.02,
    },
    containerItem: {
        marginVertical: heightScreen * 0.012,
        marginHorizontal: widthScreen * 0.015,
    },
})
