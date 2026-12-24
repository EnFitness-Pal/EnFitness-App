import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native'
import React, { useCallback, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import { SearchBar } from '@rneui/base';
import IconBottom from '../../assets/fonts';
import ButtonBack from '../../components/ButtonBack';
import LevelFilter from '../../components/LevelFilter';
import ListMessage from '../../components/ListMessage';
import Lottie from 'lottie-react-native';
import WorkoutItem from '../../components/WorkoutItem';
import { getWorkouts } from '../../api/Workout';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import useOpenWorkout from '../../hooks/useOpenWorkout';
import usePagedList from '../../hooks/usePagedList';

const WorkoutCategories = ({navigation}) => {
    const { openWorkout, premiumModal } = useOpenWorkout();
    const [level, setLevel] = useState('Beginner');
    const [search, setSearch] = useState('');
    const query = useDebouncedValue(search);
    const load = useCallback((pageNumber) => getWorkouts({
        pageNumber,
        difficulty: level,
        search: query,
    }), [level, query]);
    const { items, loading, refreshing, error, reload, loadMore } = usePagedList(load);

    const renderItem = ({ item }) => (
        <View style={styles.containerItem}>
            <WorkoutItem item={item} onPress={() => openWorkout(item)} />
        </View>
    );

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
        return items.length > 0 && error ? <ListMessage error={error} /> : null;
    };

return (
    <SafeAreaView style = {styles.container}>
    <View style = {styles.containerHeader}>
        <ButtonBack
            name='chevron-back'
            size={28}
            onPress={() => navigation.goBack()}
        />
        <Text style = {{fontSize: 20, fontWeight: 'bold', color: colors.WHITE, alignSelf:'center', marginLeft:widthScreen * 0.1}}>Workout Categories</Text>
    </View>
    <View style = {styles.containerSearch}>
    <SearchBar
                placeholder="Search your workout..."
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
                showLoading={loading}
    />
    </View>
    <LevelFilter value={level} onChange={setLevel} stylesContainer={styles.containerFilter} />
    <View style={styles.containerBody}>
        <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={(item) => String(item.Id)}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<ListMessage loading={loading} error={error} text="No workouts found" />}
            ListFooterComponent={renderFooter()}
            onEndReached={loadMore}
            onEndReachedThreshold={0.35}
            refreshing={refreshing}
            onRefresh={reload}
            maxToRenderPerBatch={10}
            initialNumToRender={10}
            windowSize={10}
        />
    </View>
    {premiumModal}
    </SafeAreaView>
)
}

export default WorkoutCategories

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.BG,
    },
    containerSearch: {
        marginTop: heightScreen * 0.02,
        marginHorizontal: widthScreen * 0.032,
    },
    containerHeader: {
        flexDirection: 'row',
        marginHorizontal: widthScreen * 0.05,
        alignItems: 'center',
    },
    containerFilter: {
        marginTop: heightScreen * 0.012,
    },
    containerBody: {
        flex: 1,
        marginTop: heightScreen * 0.02,
        alignItems: 'center',
    },
    containerItem: {
        marginVertical: heightScreen * 0.012,
    }
})
