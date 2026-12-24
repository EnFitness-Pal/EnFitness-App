import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { colors, widthScreen } from '../../utility'
import ButtonBack from '../../components/ButtonBack'
import ListMessage from '../../components/ListMessage'
import { getAllRank } from '../../api/Ranking'
import RankCard from '../../components/RankCard'
import { useSelector } from 'react-redux'

const Settings = ({navigation}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const theme = useSelector(state => state.state.theme);

  useEffect(() => {
    getAllRank()
      .then((response) => setData(response.data ?? []))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [])

  const renderItem = ({ item }) => <RankCard item={item} />;

  return (
    <SafeAreaView style={theme === 'dark' ? styles.container: styles.containerlight}>
      <View style = {styles.containerHeader}>
        <ButtonBack
            name='chevron-back'
            size={28}
            onPress={() => navigation.goBack()}
        />
        <Text style = {{fontSize: 20, fontWeight: 'bold', color: theme === 'dark' ? colors.WHITE : colors.BG, alignSelf:'center', marginLeft:widthScreen * 0.23}}>Ranking</Text>
      </View>
      <FlatList
        data = {data}
        numColumns={2}
        renderItem = {renderItem}
        ListEmptyComponent={<ListMessage loading={loading} error={error} text="No ranks found" />}
        style={{alignSelf:'center'}}
        scrollEnabled={false}
      />
    </SafeAreaView>
  )
}

export default Settings

const styles = StyleSheet.create({
  container:{
    flex:1,
    backgroundColor:colors.BG
  },
  containerlight: {
    flex: 1,
    backgroundColor: colors.WHITE,
  },
  containerHeader: {
    flexDirection: 'row',
    marginHorizontal: widthScreen * 0.05,
    alignItems: 'center',
  },
})
