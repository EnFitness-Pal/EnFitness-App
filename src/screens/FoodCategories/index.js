import { Alert, FlatList, RefreshControl, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import ButtonBack from '../../components/ButtonBack'
import { useNavigation } from '@react-navigation/native'
import { SearchBar } from '@rneui/themed'
import Lottie from 'lottie-react-native';
import IconBottom from '../../assets/fonts'
import FoodRecipe from '../../components/FoodRecipe'
import ListMessage from '../../components/ListMessage'
import { getRandomRecipes, getRecipesByIDs, getRecipesBySearch } from '../../api/Recipes'
import { apiErrorMessage } from '../../api/errors'
import useDebouncedValue from '../../hooks/useDebouncedValue'

const FoodCategories = () => {
    const navigation = useNavigation();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const query = useDebouncedValue(search.trim());
    const [suggestions, setSuggestions] = useState([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    // The recipe picked from the search, shown first.
    const [picked, setPicked] = useState(null);
    const state = useRef({ busy: false, failed: false }).current;

    const loadRecipes = useCallback(async (replace) => {
        if (state.busy) {
            return;
        }
        state.busy = true;
        setLoading(true);
        try {
            const recipes = (await getRandomRecipes(10)).data?.recipes ?? [];
            state.failed = false;
            setError(null);
            setData((previous) => {
                const shown = replace ? [] : previous;
                const known = new Set(shown.map(({ id }) => id));
                return [...shown, ...recipes.filter(({ id }) => !known.has(id))];
            });
        } catch (err) {
            state.failed = true;
            setError(err);
        } finally {
            state.busy = false;
            setLoading(false);
        }
    }, [state]);

    useEffect(() => {
        loadRecipes(true);
    }, [loadRecipes]);

    // After a failure only pulling down tries again. Otherwise the end of the
    // list would ask again and again.
    const handleLoadMore = () => {
        if (!state.failed) {
            loadRecipes(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        setPicked(null);
        await loadRecipes(true);
        setRefreshing(false);
    };

    useEffect(() => {
        if (query === '') {
            setSuggestions([]);
            return;
        }
        let current = true;
        setLoadingSuggestions(true);
        getRecipesBySearch(query)
            .then((response) => current && setSuggestions(response.data ?? []))
            .catch((err) => {
                if (current) {
                    setSuggestions([]);
                    console.log('Could not search recipes:', err.message);
                }
            })
            .finally(() => current && setLoadingSuggestions(false));
        return () => {
            current = false;
            setLoadingSuggestions(false);
        };
    }, [query]);

    const pickRecipe = async (id) => {
        setSearch('');
        try {
            const response = await getRecipesByIDs(id);
            setPicked(response.data?.[0] ?? null);
        } catch (err) {
            Alert.alert('Something went wrong', apiErrorMessage(err, 'Could not load this recipe. Please try again.'));
        }
    };

    const recipes = picked ? [picked, ...data.filter(({ id }) => id !== picked.id)] : data;

    const renderItem = ({ item, index }) => {
        return (
            <View style={styles.containerItem}>
                <FoodRecipe
                    item={item} index={index} />
            </View>
        )
    }
    const renderFooter = () => {
        if (loading) {
            return (
                <Lottie
                    source={require('../../assets/lottie/8707-loading.json')}
                    autoPlay
                    loop
                    style={{width: widthScreen * 0.4, alignSelf: 'center'}}
                />
            );
        }
        return recipes.length > 0 && error ? <ListMessage error={error} /> : null;
    }
  return (
    <SafeAreaView style = {styles.container}>
        <View style = {styles.containerHeader}>
            <ButtonBack
                name='chevron-back'
                size={28}
                onPress={() => navigation.goBack()}
            />
            <Text style = {{fontSize: 20, fontWeight: 'bold', color: colors.WHITE, alignSelf:'center', marginLeft:widthScreen * 0.15}}>Dish Categories</Text>
        </View>
    <View style = {styles.containerSearch}>
        <SearchBar
            placeholder="Search your food..."
            onChangeText={setSearch}
            value={search}
            platform="ios"
            containerStyle={{
                backgroundColor: colors.BG,
                borderTopWidth: 0,
                borderBottomWidth: 0,
                height: heightScreen * 0.08,
        
            }}
            inputContainerStyle={{
                backgroundColor: colors.WHITE,
                height: heightScreen * 0.06,
                borderRadius: 20,
                borderBottomLeftRadius: search !== ""? 0 : 20,
                borderBottomRightRadius: search !== ""? 0 : 20,
            }}
            inputStyle={{
                fontSize: 16,
                color: colors.BG,
            }}
            searchIcon={() => {
                return (
                    <IconBottom
                        name='search'
                        size={28}
                        color={colors.MAIN}
                    />
                )
            }}
            autoFocus={true}
            showLoading={loadingSuggestions}
        />
        { (search !== "") &&
        (<View style={styles.containerListSearch}>
            <FlatList
                data={suggestions}
                keyboardShouldPersistTaps="handled"
                renderItem={({item}) => (
                    <TouchableOpacity onPress={() => pickRecipe(item.id)}>
                        <Text numberOfLines={1} style={styles.itemSearch}>{item?.title}</Text>
                    </TouchableOpacity>
                )}
                keyExtractor={(item) => String(item.id)}
                showsVerticalScrollIndicator={false}
            />
        </View>)
        }
    </View>
    <View style={styles.containerBody}>
        <FlatList
            numColumns={2}
            data={recipes}
            renderItem={renderItem}
            keyExtractor={(item) => String(item.id)}
            columnWrapperStyle={{justifyContent: 'space-between'}}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={<ListMessage loading={loading} error={error} text="No dishes found" />}
            ListFooterComponent={renderFooter()}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.1}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    progressBackgroundColor={colors.MAIN}
                    tintColor={colors.MAIN}
                />
            }
            maxToRenderPerBatch={10}
            windowSize={10}
        />
    </View>
    </SafeAreaView>
  )
}

export default FoodCategories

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
    containerSearch: {
        zIndex: 1,
        marginTop: heightScreen * 0.02,
        marginHorizontal: widthScreen * 0.032,
    },
    containerBody: {
        flex: 1,
        marginTop: heightScreen * 0.02,
        alignItems: 'center',
    },
    containerItem: {
        marginVertical: heightScreen * 0.012,
        marginHorizontal: widthScreen * 0.015,
    },
    itemSearch: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: heightScreen * 0.02,
    },
    containerListSearch: {
        flex: 1,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        padding: 15,
        marginLeft: widthScreen * 0.02,
        width: widthScreen * 0.745,
        marginTop: heightScreen * 0.071,
        position: 'absolute',
        backgroundColor: colors.WHITE,
    }
})
