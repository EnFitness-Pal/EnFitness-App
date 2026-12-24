import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useContext, useState } from 'react'
import { colors, heightScreen, widthScreen } from '../../utility'
import ButtonBack from '../../components/ButtonBack';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import { AuthContext } from '../../context/AuthContext';
import { AxiosContext } from '../../context/AxiosContext';
import { createNewsFeed, updateNewsFeed } from '../../api/NewsFeed';
import { apiErrorMessage } from '../../api/errors';
import { uploadFile } from '../../services/upload';
import ReactNativeModal from 'react-native-modal';
import * as Progress from 'react-native-progress';

const UploadProgress = ({ title, percent }) => (
    <View style={{marginVertical: heightScreen * 0.02}}>
        <View style={{flexDirection:'row', justifyContent:'space-between'}}>
            <Text style={styles.textUpload}>{title}</Text>
            <Text style={[styles.textUpload, {marginRight:widthScreen * 0.05}]}>{percent}%</Text>
        </View>
        <Progress.Bar progress={percent/100} width={widthScreen * 0.7} style={{alignSelf:'center'}} color={colors.MAIN}/>
    </View>
);

// A new post with the picked image and video, or an existing post to edit.
const CreatePost = ({navigation, route}) => {
    const { userID } = useContext(AuthContext);
    const { person } = useContext(AxiosContext);
    const { post, image = post?.Image, video = post?.Video } = route.params ?? {};
    const [status, setStatus] = useState(post?.Status ?? '');
    const [transferredImage, setTransferredImage] = useState(0);
    const [transferredVideo, setTransferredVideo] = useState(0);
    const [loading, setLoading] = useState(false);
    const isOnly = !(image && video);

    const createPost = async () => {
      const [imageUrl, videoUrl] = await Promise.all([
        image ? uploadFile(image, 'news-feed/image', setTransferredImage) : null,
        video ? uploadFile(video, 'news-feed/video', setTransferredVideo) : null,
      ]);
      await createNewsFeed(userID, status, imageUrl, videoUrl);
    };

    const handleSharePost = async () => {
      if (post && !status.trim()) {
        Alert.alert('Nothing to save', 'Please say something about this.');
        return;
      }
      setLoading(true);
      try {
        await (post ? updateNewsFeed(post.Id, status, post.Image, post.Video) : createPost());
        navigation.goBack();
      } catch (err) {
        Alert.alert('Something went wrong', apiErrorMessage(err, 'Your post was not saved. Please try again.'));
      } finally {
        setLoading(false);
      }
    };

  return (
    <View style ={styles.container}>
      <View style = {styles.containerHeader}>
      <ButtonBack
              name='chevron-back'
              size={28}
              onPress={() => navigation.goBack()}
              styleButton={{marginTop:heightScreen * 0.044, backgroundColor:colors.GRAYDARK}}
          />
        <Text style = {styles.textHeader}>{post ? 'Edit Post' : 'New Post'}</Text>
        <TouchableOpacity onPress={handleSharePost} disabled={loading} accessibilityRole="button">
        <Text style={styles.textShare}>{post ? 'Save' : 'Share'}</Text>
        </TouchableOpacity>
      </View>
      <View style ={styles.header}>
        <View style = {{flexDirection:'row'}}>
        <FastImage
            source={{uri: person?.Avatar}}
            resizeMode={FastImage.resizeMode.cover}
            style={styles.avt}
        />
        <Text numberOfLines={1} style={styles.name}>{person?.FullName}</Text>
        </View>
    </View>
    <TextInput
        placeholder='Say something about this...'
        placeholderTextColor={colors.GRAYLIGHT}
        style={styles.textStatus}
        multiline={true}
        value={status}
        onChangeText={setStatus}
    />
    <View style={{flexDirection:'row'}}>
        {image ? <FastImage
            resizeMode={isOnly ? FastImage.resizeMode.contain : FastImage.resizeMode.cover}
            source={{ uri: image }}
            style={isOnly ? styles.mediaOnly : styles.media}
        /> : null}
        {video ? <Video
            source={{ uri: video }}
            style={isOnly ? styles.mediaOnly : styles.media}
            resizeMode="contain"
            paused={true}
            controls={true}
            ignoreSilentSwitch={"obey"}
        /> : null}
    </View>
    <ReactNativeModal
      isVisible = {loading}
    >
      <View style={styles.modal}>
        <Text style={styles.titleModal}>{post ? 'Saving' : 'Uploading'}</Text>
        {post ? null : <View style = {{marginVertical: heightScreen * 0.01}}>
          {image ? <UploadProgress title="Image" percent={transferredImage} /> : null}
          {video ? <UploadProgress title="Video" percent={transferredVideo} /> : null}
        </View>}
      </View>
    </ReactNativeModal>
    </View>
  )
}

export default CreatePost

const styles = StyleSheet.create({
    container:{
        flex:1,
        backgroundColor:colors.BG
      },
      containerHeader:{
        flexDirection:'row',
        justifyContent:'space-between',
        paddingHorizontal:widthScreen * 0.05,
        height:heightScreen * 0.1,
        backgroundColor:colors.GRAYDARK
      },
      textShare:{
        marginTop:heightScreen * 0.055,
        fontSize:18,
        color:colors.MAIN,
        fontWeight:'bold',
        fontFamily:'Poppins'
      },
    textHeader:{
        fontFamily:'Poppins',
        fontSize:18,
        color:colors.WHITE,
        marginTop:heightScreen * 0.055,
        fontWeight:'bold',
      },
    header:{
        flexDirection:'row',
        justifyContent:'space-between',
        marginHorizontal:widthScreen * 0.03,
        paddingBottom: heightScreen * 0.015,
        paddingTop: heightScreen * 0.015,
    },
    avt:{
        width: widthScreen * 0.1,
        height: widthScreen * 0.1,
        borderRadius: widthScreen * 0.1
    },
    name:{
        color: colors.WHITE,
        fontFamily:'Poppins',
        fontSize:18,
        alignSelf:'center',
        marginLeft: widthScreen * 0.03,
        fontWeight: '600'
    },
    textStatus:{
        width: widthScreen * 0.93,
        alignSelf:'center',
        justifyContent: 'center',
        color: colors.WHITE,
        fontSize:17
    },
    media:{
        marginTop: heightScreen * 0.02,
        marginLeft: heightScreen * 0.01,
        width: widthScreen * 0.47,
        height: heightScreen * 0.35,
    },
    mediaOnly:{
        marginTop: heightScreen * 0.02,
        width: widthScreen,
        height: heightScreen * 0.45,
    },
    modal:{
      height: heightScreen * 0.3,
      width: widthScreen * 0.8,
      backgroundColor: colors.BG,
      alignSelf:'center',
      borderRadius: widthScreen * 0.04
    },
    titleModal:{
      alignSelf:'center',
      fontFamily:'Poppins',
      fontSize: 18,
      color:colors.WHITE,
      marginTop:heightScreen * 0.03,
      fontWeight:'600'
    },
    textUpload:{
      marginBottom:heightScreen * 0.015,
      marginLeft:heightScreen * 0.02,
      fontFamily:'Poppins',
      fontSize: 15,
      color:colors.WHITE
    }
})
