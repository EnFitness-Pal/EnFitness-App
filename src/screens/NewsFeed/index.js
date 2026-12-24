import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react'
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors, heightScreen, widthScreen } from '../../utility';
import FeedCard from '../../components/FeedCard';
import ListMessage from '../../components/ListMessage';
import { useSelector } from 'react-redux';
import { BottomSheet } from '@rneui/base';
import { AuthContext } from '../../context/AuthContext';
import { deletePost, getAllNewsFeed } from '../../api/NewsFeed';
import { apiErrorMessage } from '../../api/errors';
import AnimatedLottieView from 'lottie-react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import { useFocusEffect } from '@react-navigation/native';
import ModalGlobal from '../../components/ModalGlobal';
import usePagedList from '../../hooks/usePagedList';

const PAGE_SIZE = 10;

const isVideo = ({ type }) => Boolean(type?.startsWith('video'));

const NewsFeed = ({navigation}) => {
  const theme = useSelector(state => state.state.theme);
  const { userID } = useContext(AuthContext);
  const [isVisibleDot, setIsVisibleDot] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [type, setType] = useState('ask');
  // The post whose menu is open.
  const [post, setPost] = useState(null);
  const load = useCallback((page) => getAllNewsFeed(userID, page, PAGE_SIZE), [userID]);
  const { items, setItems, loading, refreshing, error, reload, loadMore } = usePagedList(load);
  const wentToPost = useRef(false);
  const confirmTimer = useRef();

  useEffect(() => () => clearTimeout(confirmTimer.current), []);

  // Only after writing or editing a post. Reloading each time the tab opens
  // would lose the place where the user was reading.
  useFocusEffect(useCallback(() => {
    if (wentToPost.current) {
      wentToPost.current = false;
      reload();
    }
  }, [reload]));

  const openPost = (params) => {
    wentToPost.current = true;
    navigation.push('CreatePost', params);
  };

  const handleDeletePost = async () => {
    setType('loading');
    try {
      await deletePost(post.Id);
      setItems((previous) => previous.filter(({ Id }) => Id !== post.Id));
      setType('success');
    } catch (err) {
      setIsVisible(false);
      Alert.alert('Something went wrong', apiErrorMessage(err, 'Your post was not deleted. Please try again.'));
    }
  };

  const selectedLibrary = async () => {
    const response = await launchImageLibrary({
      presentationStyle:'overFullScreen',
      mediaType: "mixed",
      selectionLimit: 2,
      formatAsMp4: true,
      assetRepresentationMode:'current'
    });
    if (response.errorCode) {
      Alert.alert('Something went wrong', response.errorCode === 'permission'
        ? 'Please allow access to your photos in the settings of your phone.'
        : 'Could not open your photos. Please try again.');
      return;
    }
    if (response.didCancel || !response.assets?.length) {
      return;
    }
    const image = response.assets.find((asset) => !isVideo(asset));
    const video = response.assets.find(isVideo);
    if (response.assets.length > 1 && !(image && video)) {
      Alert.alert('Only one of each', 'A post can have one picture and one video, so only the first one is used.');
    }
    openPost({ image: image?.uri, video: video?.uri });
  };

  const renderItem = ({ item }) => (
    <FeedCard item={item} onPressDot={() => {
      setPost(item);
      setIsVisibleDot(true);
    }}/>
  );

  const renderFooter = () => {
    if (loading && items.length > 0 && !refreshing) {
      return (
        <AnimatedLottieView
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
    <View style ={styles.container}>
      <View style = {styles.containerHeader}>
        <Text style = {styles.textHeader}>News Feed</Text>
        <TouchableOpacity onPress={selectedLibrary} accessibilityRole="button" accessibilityLabel="New post">
        <MaterialCommunityIcons
          name='newspaper-plus'
          size = {35}
          color={colors.WHITE}
          style={{marginTop:heightScreen * 0.05}}
        />
        </TouchableOpacity>
      </View>
      {loading && items.length === 0?
      <AnimatedLottieView
      source={require('../../assets/lottie/97930-loading.json')}
      autoPlay
      loop
      style={{ width: heightScreen * 0.1, height: heightScreen * 0.1, alignSelf: 'center'}}
    /> 
      :
      <FlatList 
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.Id)}
        style = {{paddingTop: heightScreen * 0.02}}
        ListEmptyComponent={<ListMessage error={error} text="There are no posts yet. Share the first one!" />}
        ListFooterComponent={renderFooter()}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={refreshing}
        onRefresh={reload}
      />}
      <BottomSheet
      isVisible={isVisibleDot}
      containerStyle={styles.containerBottomSheet}
      backdropStyle={{ backgroundColor: 'rgba(0.5, 0.25, 0, 0.2)' }}
      modalProps={{ animationType: 'fade' }}
      onBackdropPress={() => setIsVisibleDot(false)}
      theme={theme === 'dark' ? 'DARK' : 'LIGHT'}
    >
      <View style={[styles.bottomSheet, { backgroundColor: theme === 'dark'? colors.WHITE: colors.BACK}]}>
        <TouchableOpacity 
        onPress={() => {
          setIsVisibleDot(false);
          openPost({ post });
        }}
        style = {styles.buttonOptions}>
          <View style = {{backgroundColor:colors.GRAYDARK, padding:7, borderRadius:20}}>
          <Ionicons name='ios-person-circle-outline' size={28} color={colors.WHITE} />
          </View>
          <Text style = {styles.textOptions}>Edit Post</Text>
        </TouchableOpacity>
        <TouchableOpacity style = {styles.buttonOptions}
          onPress = {()=>{
            setIsVisibleDot(false)
            setType('ask');
            // iOS cannot show a modal while the menu is still closing.
            confirmTimer.current = setTimeout(() => setIsVisible(true), 500);
          }}
        >
          <View style = {{backgroundColor:colors.GRAYDARK, padding:8, borderRadius:20}}>
          <Ionicons name='ios-trash' size={26} color={colors.WHITE} />
          </View>
          <Text style = {styles.textOptions}>Delete Post</Text>
        </TouchableOpacity>
        <TouchableOpacity style = {styles.buttonOptions}
          onPress = {() => setIsVisibleDot(false)}
        >
          <View style = {{backgroundColor:colors.GRAYDARK, padding:8, borderRadius:20}}>
          <Ionicons name='ios-caret-down-circle' size={26} color={colors.WHITE} />
          </View>
          <Text style = {styles.textOptions}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
    <ModalGlobal
        isVisible={isVisible}
        type={type}
        question="Do you want to delete this post?"
        doneText="You've deleted this post!"
        onConfirm={handleDeletePost}
        onCancel={() => setIsVisible(false)}
        onDone={() => setIsVisible(false)}
    />
    </View>
  )
}

export default NewsFeed

const styles = StyleSheet.create({
  container:{
    flex:1,
    backgroundColor:colors.BG
  },
  containerHeader:{
    flexDirection:'row',
    justifyContent:'space-between',
    paddingHorizontal:widthScreen * 0.05,
    height:heightScreen * 0.11,
    borderBottomWidth:0.4,
    borderBottomColor:colors.GRAYLIGHT
  },
  textHeader:{
    fontFamily:'Billabong',
    fontSize:35,
    color:colors.WHITE,
    marginTop:heightScreen * 0.05,
  },
  bottomSheet: {
    backgroundColor: colors.WHITE,
    height: heightScreen * 0.3,
    width: widthScreen,
    alignSelf: 'center',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingLeft: widthScreen * 0.08,
    paddingTop: widthScreen * 0.08,
  },
  buttonOptions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: heightScreen * 0.03,
  },
  textOptions: {
    fontSize: 18,
    fontWeight: '500',
    marginLeft: widthScreen * 0.04,
  },
  containerBottomSheet: {
    backgroundColor: 'rgba(0.5, 0.25, 0, 0.2)',
    height: heightScreen,
    width: widthScreen,
    alignSelf: 'center',
  },
})
