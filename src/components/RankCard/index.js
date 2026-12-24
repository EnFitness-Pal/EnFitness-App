import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import { rankColor, rankImage } from '../../utility/ranks'
import FastImage from 'react-native-fast-image'

const RankCard = ({item}) => {
  return (
    <View style = {styles.container}>
      <FastImage
        source={rankImage(item?.TierName)}
        resizeMode={FastImage.resizeMode.contain}
        style={{ height: widthScreen * 0.27, width: widthScreen * 0.35}}
      />
      <Text style ={[styles.title, { color: rankColor(item?.TierName) }]}>{item?.TierName}</Text>
      <Text style ={styles.point}>{item?.MinPoints} - {item?.MaxPoints}</Text>
    </View>
  )
}

export default RankCard

const styles = StyleSheet.create({
    container:{
        width: widthScreen * 0.4,
        height: heightScreen * 0.25,
        alignItems:'center',
        marginTop:10
    },
    title:{
      fontFamily:'Poppins',
      fontWeight:'700',
      fontSize:20,
      color: colors.GRAYLIGHT
    },
    point:{
      fontFamily:'Poppins',
      fontWeight:'700',
      fontSize:15,
      color: colors.GRAYLIGHT
    }
})