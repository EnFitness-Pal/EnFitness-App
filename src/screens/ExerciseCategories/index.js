import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native'
import React, { useCallback, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import ButtonBack from '../../components/ButtonBack'
import { SearchBar } from '@rneui/themed'
import IconBottom from '../../assets/fonts'
import Lottie from 'lottie-react-native';
import { getExercises } from '../../api/Exercise'
import Exercise from '../../components/Exercise'
import ListMessage from '../../components/ListMessage'
import TrackExerciseModal from '../../components/TrackExerciseModal'
import useDebouncedValue from '../../hooks/useDebouncedValue'
import usePagedList from '../../hooks/usePagedList'

const ExerciseCategories = ({ navigation }) => {
    const [itemEx, setItemEx] = useState(null);
    const [search, setSearch] = useState('');
    const query = useDebouncedValue(search);
    const load = useCallback((pageNumber) => getExercises({ pageNumber, search: query }), [query]);
    const { items, loading, refreshing, error, reload, loadMore } = usePagedList(load);

    const renderItem = useCallback(({ item }) => (
        <Exercise item={item} onPress={() => setItemEx(item)} />
    ), []);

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
          <Text style = {{fontSize: 18, fontWeight: 'bold', color: colors.WHITE, alignSelf:'center', marginLeft:widthScreen * 0.12}}>Exercise Categories</Text>
      </View>
      <View style = {styles.containerSearch}>
        <SearchBar
            placeholder="Search your favorites..."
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
            autoFocus={true}
            showLoading={loading}
        />
      </View>
      <View style={styles.containerListItem}>
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={(item) => String(item.Id)}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<ListMessage loading={loading} error={error} text="No exercises found" />}
            ListFooterComponent={renderFooter()}
            onEndReached={loadMore}
            onEndReachedThreshold={0.35}
            refreshing={refreshing}
            onRefresh={reload}
          />
        </View>
        <TrackExerciseModal
            isVisible={itemEx !== null}
            name={itemEx?.Name}
            getCalories={() => itemEx.Calories}
            onClose={() => setItemEx(null)}
        />
    </SafeAreaView>
  )
}

export default ExerciseCategories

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
    marginTop: heightScreen * 0.01,
    marginHorizontal: widthScreen * 0.04,
  },
  containerListItem: {
    flex:1,
  },
})
