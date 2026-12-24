import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useContext, useEffect, useState } from 'react'
import { useIsFocused } from '@react-navigation/native';
import FastImage from 'react-native-fast-image'
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors, heightScreen, widthScreen } from '../../utility';
import { rankImage } from '../../utility/ranks';
import Carousel, { Pagination } from 'react-native-snap-carousel';
import Video from 'react-native-video';
import Highlighter from 'react-native-highlight-words';
import { AuthContext } from '../../context/AuthContext';
import { reactionNewsFeed } from '../../api/NewsFeed';
import { apiErrorMessage } from '../../api/errors';

// Plays only after a tap on its controls, and stops when the user leaves.
const FeedVideo = ({ uri }) => {
  const [paused, setPaused] = useState(true);
  const isFocused = useIsFocused();
  useEffect(() => {
    if (!isFocused) {
      setPaused(true);
    }
  }, [isFocused]);
  return (
    <Video
      source={{ uri }}
      style={styles.carouselVideo}
      resizeMode="contain"
      paused={paused}
      onPlaybackRateChange={({ playbackRate }) => {
        if (playbackRate > 0) {
          setPaused(false);
        }
      }}
      controls={true}
    />
  );
};

const renderCarouselItem = ({ item }) => item.type === 'video'
  ? <FeedVideo uri={item.source} />
  : <FastImage resizeMode={FastImage.resizeMode.cover} source={{ uri: item.source }} style={styles.carouselImage} />;

const votesOf = (item) => ({
  UpVote: item?.UpVotes ?? 0,
  DownVote: item?.DownVotes ?? 0,
  mine: item?.StatusVotes ?? 'None',
});

const FeedCard = ({onPressDot, item}) => {
    const [activeSlide, setActiveSlide] = useState(0);
    const { userID } = useContext(AuthContext)
    const [saving, setSaving] = useState(false);
    const [votes, setVotes] = useState(() => votesOf(item));

    useEffect(() => setVotes(votesOf(item)), [item]);

    // Voting the same way again takes the vote back, here and on the server.
    const handleVote = async (vote) => {
      setSaving(true);
      try {
        await reactionNewsFeed(item?.Id, userID, vote);
        setVotes((previous) => {
          const next = { ...previous, mine: previous.mine === vote ? 'None' : vote };
          if (previous.mine !== 'None') {
            next[previous.mine] -= 1;
          }
          if (next.mine !== 'None') {
            next[next.mine] += 1;
          }
          return next;
        });
      } catch (error) {
        Alert.alert('Something went wrong', apiErrorMessage(error, 'Reaction failed, please try again.'));
      } finally {
        setSaving(false);
      }
    }

    const carouselData = [];
    if (item?.Image) {
        carouselData.push({ type: 'image', source: item.Image });
    }
    if (item?.Video) {
        carouselData.push({ type: 'video', source: item.Video });
    }
    const date = item?.DateTime ?? '';

  return (
    <View style= {styles.container}>
      <View style ={styles.header}>
        <View style = {{flexDirection:'row'}}>
        <FastImage
            source={{uri: item?.PersonAvatar}}
            resizeMode={FastImage.resizeMode.cover}
            style={styles.avt}
        />
        <Text numberOfLines={1} style={styles.name}>{item?.PersonName}</Text>
        <FastImage
            source={rankImage(item?.TierName)}
            resizeMode={FastImage.resizeMode.contain}
            style={styles.rank}
        />
        </View>
        {item?.IsSetting?<TouchableOpacity 
        onPress={onPressDot}
        accessibilityRole="button"
        accessibilityLabel="Post options"
        style={{justifyContent:'center', marginRight: widthScreen * 0.03}}>
            <Entypo
                name = 'dots-three-vertical'
                size={20}
                color={colors.WHITE}
                style={{alignSelf:'center'}}
            />
        </TouchableOpacity>:null}
      </View>
      <View style={styles.containerSlider}>
        <Carousel
            data={carouselData}
            renderItem={renderCarouselItem}
            onSnapToItem={(index) => setActiveSlide(index)}
            sliderWidth={widthScreen}
            itemWidth={widthScreen}
        />
        <View style ={styles.containerBody}>
            <TouchableOpacity
                onPress={() => handleVote('UpVote')}
                disabled={saving}
                accessibilityRole="button"
                accessibilityLabel={`Upvote, ${votes.UpVote}`}
                accessibilityState={{ selected: votes.mine === 'UpVote' }}
                style ={{flexDirection:'row', marginLeft: heightScreen * 0.015}}>
                <Text style={styles.numofvote}>{votes.UpVote}</Text>
                <MaterialCommunityIcons 
                    name = 'arrow-up-bold'
                    color={votes.mine === 'UpVote' ?  colors.MAIN: colors.WHITE}
                    size={25}
                    style={{ marginLeft: widthScreen * 0.01}}
                />
            </TouchableOpacity>
            <TouchableOpacity
                onPress={() => handleVote('DownVote')}
                disabled={saving}
                accessibilityRole="button"
                accessibilityLabel={`Downvote, ${votes.DownVote}`}
                accessibilityState={{ selected: votes.mine === 'DownVote' }}
                style ={{flexDirection:'row', marginLeft: heightScreen * 0.01}}>
                <Text style={styles.numofvote}>{votes.DownVote}</Text>
                <MaterialCommunityIcons 
                    name = 'arrow-down-bold'
                    color={votes.mine === 'DownVote' ?  colors.MAIN: colors.WHITE}
                    size={25}
                    style={{ marginLeft: widthScreen * 0.01}}
                />
            </TouchableOpacity>
        <Pagination
            dotsLength={carouselData.length}
            activeDotIndex={activeSlide}
            containerStyle={styles.paginationContainer}
            dotStyle={styles.dotStyle}
            inactiveDotStyle={styles.inactiveDotStyle}
            inactiveDotOpacity={0.4}
            inactiveDotScale={0.6}
        />
        </View>
            <Highlighter
                highlightStyle={styles.namestatus}
                searchWords={item?.PersonName ? [item.PersonName] : []}
                autoEscape={true}
                textToHighlight={`${item?.PersonName ?? ''}  ${item?.Status ?? ''}`}
                style={styles.status}  
            />
        <View style={{flexDirection:'row',marginLeft: widthScreen * 0.05}}>
        <Text style={styles.dated}>{date.slice(0,5)}</Text>
        <Text style={styles.dotdated}>{'\u2B24'}</Text>
        <Text style={styles.dated}>{date.slice(5)}</Text>
        </View>
    </View>
    </View>
  )
}

export default FeedCard

const styles = StyleSheet.create({
    container:{
        flex:1,
        paddingBottom:heightScreen * 0.03
    },
    header:{
        flexDirection:'row',
        justifyContent:'space-between',
        marginHorizontal:widthScreen * 0.03,
        paddingBottom: 10,
    },
    avt:{
        width: widthScreen * 0.08,
        height: widthScreen * 0.08,
        borderRadius: widthScreen * 0.1
    },
    name:{
        color: colors.WHITE,
        fontFamily:'Poppins',
        fontSize:16,
        alignSelf:'center',
        marginLeft: widthScreen * 0.02,
        fontWeight: '600'
    },
    rank:{
        width: widthScreen * 0.05,
        height: widthScreen * 0.05,
        borderRadius: widthScreen * 0.1,
        alignSelf:'center',
        marginLeft: widthScreen * 0.02,
    },
      containerSlider: {
        flex: 1,
      },
      carouselImage: {
        height: heightScreen * 0.4,
      },
      carouselVideo: {
        height: heightScreen * 0.4,
      },
      paginationContainer: {
        marginLeft:widthScreen * 0.13,
        paddingBottom:heightScreen * 0.01,
        paddingTop:heightScreen * 0.01
      },
      dotStyle: {
        width: heightScreen * 0.012,
        height: heightScreen * 0.012,
        borderRadius: heightScreen * 0.012,
        backgroundColor: colors.MAIN,
      },
      inactiveDotStyle: {
        backgroundColor: colors.WHITE,
      },
      containerBody:{
        flexDirection:'row',
        marginTop: heightScreen * 0.02,
        paddingHorizontal: heightScreen * 0.01
      },
      numofvote:{
        fontSize: 17,
        color: colors.WHITE,
        alignSelf:'center',
        fontFamily:'Poppins',
        fontWeight:'600'
      },
    namestatus:{
        color: colors.WHITE,
        fontFamily:'Poppins',
        fontSize:16,
        alignSelf:'center',
        marginLeft: widthScreen * 0.02,
        fontWeight: '600',
    },
    status:{
        color: colors.WHITE,
        fontFamily:'Poppins',
        fontSize:15,
        paddingHorizontal: heightScreen * 0.025,
        marginTop: heightScreen * 0.01
    },
    dated:{
        marginTop: heightScreen * 0.01,
        color:colors.GRAYLIGHT,
    },
    dotdated:{
        fontSize:3,
        marginTop: heightScreen * 0.01,
        color:colors.GRAYLIGHT,
        alignSelf:'center',
        paddingLeft:widthScreen * 0.015,
        paddingHorizontal: widthScreen * 0.01
    }
})