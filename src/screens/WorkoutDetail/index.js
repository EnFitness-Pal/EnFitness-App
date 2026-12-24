import { Alert, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useContext, useState } from 'react'
import FastImage from 'react-native-fast-image'
import ButtonBack from '../../components/ButtonBack'
import { colors, heightScreen, widthScreen } from '../../utility'
import Carousel from 'react-native-snap-carousel';
import Video from 'react-native-video';
import { ScrollView } from 'react-native-gesture-handler';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Accordion from 'react-native-collapsible/Accordion';
import CardInfo from '../../components/CardInfo';
import TrackExerciseModal from '../../components/TrackExerciseModal';
import { addWorkoutFav, deleteUserFav, getAllWorkoutFav } from '../../api/Favorites'
import { AuthContext } from '../../context/AuthContext'
import { useFocusEffect } from '@react-navigation/native'
import { Button } from '@rneui/themed'
import { getMets } from '../../api/Tracking'
import { apiErrorMessage, userError } from '../../api/errors'
import { AxiosContext } from '../../context/AxiosContext'
import { useSelector } from 'react-redux'
import DropDownPicker from 'react-native-dropdown-picker'

const LEVELS = [
    { label: 'Lightly Active', value: 'light' },
    { label: 'Normal', value: 'normal' },
    { label: 'Very Active', value: 'extreme' },
];

const renderVideo = ({ item }) => (
    <Video
        source={{ uri: item }}
        style={styles.backgroundVideo}
        resizeMode="cover"
        repeat={true}
        muted={true}
        paused={true}
        controls={true}
        ignoreSilentSwitch={"obey"}
    />
);

const WorkoutDetail = ({ route, navigation }) => {
    const { item: workout } = route.params;
    const { userID } = useContext(AuthContext);
    const { person } = useContext(AxiosContext);
    const theme = useSelector(state => state.state.theme);
    const [activeSections, setActiveSections] = useState([]);
    // null when this workout is not a favorite
    const [favoriteId, setFavoriteId] = useState(null);
    const [savingFavorite, setSavingFavorite] = useState(false);
    const [isModalVisible, setModalVisible] = useState(false);
    const [level, setLevel] = useState('normal');
    const [open, setOpen] = useState(false);
    const [readmore, setReadmore] = useState(false)

    const findFavorite = useCallback(async () => {
        const favorites = await getAllWorkoutFav(userID, '');
        return favorites.find(({ Id }) => Id === workout?.Id)?.UserFavoritesId ?? null;
    }, [userID, workout?.Id]);

    useFocusEffect(useCallback(() => {
        let current = true;
        findFavorite()
            .then((id) => current && setFavoriteId(id))
            .catch((err) => console.log('Could not load the favorites:', err.message));
        return () => {
            current = false;
        };
    }, [findFavorite]));

    const toggleFavorite = async () => {
        setSavingFavorite(true);
        try {
            if (favoriteId) {
                await deleteUserFav(favoriteId);
                setFavoriteId(null);
            } else {
                const { data } = await addWorkoutFav(userID, workout.Id);
                // Without its id the favorite could not be removed again.
                setFavoriteId(data?.UserFavoritesId || await findFavorite());
            }
        } catch (err) {
            Alert.alert('Something went wrong', apiErrorMessage(err, 'Could not update your favorites. Please try again.'));
        } finally {
            setSavingFavorite(false);
        }
    };

    const getCalories = async (minutes) => {
        if (!person) {
            throw userError('Your profile is still loading. Please try again.');
        }
        const { data } = await getMets(
            workout?.ExerciseName,
            minutes,
            level,
            person.Height,
            person.Weight,
            person.BodyFat,
            person.Age,
            person.Sex === true ? 'Male' : 'Female'
        );
        const calories = (person.Weight * data?.METs) / 60;
        if (!(calories > 0)) {
            throw userError('The calories of this workout could not be calculated. Please try again.');
        }
        return calories;
    };

    const SECTIONS = [
        {
        title: 'First',
        content: workout?.VideoURL,
        },
        {
        title: 'Second',
        content: workout?.Steps,
        },
    ];

    const renderHeader = (section, index, isActive) => (
        <CardInfo
          title={section.title === 'First' ? `Video : ${section.content?.length ?? 0}` : "Steps"}
          onActive={isActive}
          styleContainer={{
            flex: 1,
            borderLeftColor: section.title === 'First' ? "#FF6000" : "#009FBD",
            borderLeftWidth: 5,
            alignSelf: 'center',
          }}
        />
    );

    const renderContent = (section) => {
        if (section.title === 'First') {
        return (
        <View style={styles.containerVideo}>
            <Carousel
                data={section?.content}
                renderItem={renderVideo}
                sliderWidth={widthScreen}
                itemWidth={widthScreen * 0.9}
                loop={true}
                inactiveSlideScale={1}
                inactiveSlideOpacity={1}
                enableMomentum={true}
                activeSlideAlignment={'start'}
            />
        </View>)
    } else {
    return (
    <View style={styles.containerContent}>
      <FlatList
        data={section?.content}
        keyExtractor={(item, index) => String(index)}
        renderItem={({ item, index }) => { 
          return (
            <View style={{
              width: widthScreen * 0.9,
              height: heightScreen * 0.07,
              flexDirection: 'row',
              alignItems: 'center',
              marginHorizontal: widthScreen * 0.05,
              marginTop: heightScreen * 0.05,
              marginVertical: heightScreen * 0.03,
            }}>
              <View style = {{ width: widthScreen * 0.1, height: heightScreen * 0.08}}>
                <Text style={{alignSelf:'center', color: colors.MAIN, fontSize: 12, fontFamily: "Poppins-Bold", fontWeight: "500"}}>Step</Text>
                      <Text numberOfLines={1} style={{ color: colors.MAIN, fontSize: 30, fontFamily: "Poppins-Bold", fontWeight: "bold", alignSelf: 'center' }}>{index + 1}</Text>
              </View>
              <View style ={{justifyContent:'center', marginLeft:10,width:widthScreen * 0.75, height: heightScreen * 0.2}}>
                <Text style={{lineHeight: 18 ,color: colors.WHITE, fontSize: 14, fontFamily: "Poppins-Bold", fontWeight: "400"}}>{item}</Text>
              </View>
            </View>
          )
        }}
        scrollEnabled={false}
      />
    </View>
        )
    }    
    }

  return (
    <View style = {styles.container}>
        <SafeAreaView style = {styles.containerImg}>    
            <FastImage
            style={styles.containerHeader}
            source={{uri: workout?.Thumbnail}}
            resizeMode={FastImage.resizeMode.cover}
              />
        <View style= {styles.statusbar}>
        <ButtonBack
          onPress={() => navigation.goBack()}
          name = 'chevron-back'
        />
        <View style = {{flexDirection:'row'}}>
        <Button
          icon={{
              name: 'add',
              size: 28,
              color: 'white',
          }}
          radius={100}
          iconContainerStyle={{alignSelf: 'center', justifyContent: 'center', alignItems: 'center', width: widthScreen * 0.12, height: heightScreen * 0.0554}}
          loadingProps={{
            size: 'small',
            color: colors.MAIN,
          }}
          buttonStyle={{
            backgroundColor: colors.BACK,
            borderColor: 'transparent',
            borderWidth: 0,
            height: heightScreen * 0.0554,
          }}
          style={{ width: widthScreen * 0.12 }}
          size={'sm'}
          accessibilityLabel="Track this workout"
          onPress={() => setModalVisible(true)}
        />
        <Button
          buttonStyle = {{
            backgroundColor: colors.BACK, 
            height: heightScreen * 0.0554,
            width: widthScreen * 0.12,
            borderRadius: 30,
          }}
          icon={{
            name: favoriteId ? "ios-heart":'heart-outline',
            type: 'ionicon',
            color: colors.WHITE,
          }}
          iconContainerStyle={{
            height: heightScreen * 0.0554,
            width: widthScreen * 0.12,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          style={{ width: widthScreen * 0.12, marginLeft: widthScreen * 0.02 }}
          accessibilityLabel={favoriteId ? 'Remove from favorites' : 'Add to favorites'}
          onPress={toggleFavorite}
          loading={savingFavorite}
          />
        </View>
        </View>
        </SafeAreaView>
        <ScrollView style = {styles.container}>
        <View style={styles.containerBody}>
          <Text numberOfLines={1} style={styles.title}>{workout?.ExerciseName}</Text>
          <Text style={styles.subtitle}>Difficulty: {workout?.Difficulty}</Text>
            <Text 
                numberOfLines={readmore ? null : 5}
                style={styles.content}>
                {workout?.Details}
            
            </Text>
            {workout?.Details ?
             <Text onPress = {() => setReadmore(!readmore)} style = {styles.readmore}>{readmore? 'Read less' : 'Read more'}</Text>
                :   null}
            <View style = {styles.detail}>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginHorizontal: widthScreen * 0.05,
                    marginLeft: widthScreen * 0.05,
                }}>
                    <FontAwesome5
                        name='dumbbell' 
                        size={27}
                        color={colors.MAIN}
                          />
                    <Text style={{
                        marginLeft: 10,
                        fontFamily: "Poppins-Bold",
                        color: colors.MAIN,
                          }}>Category: {workout?.Category}</Text>
                </View>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: heightScreen * 0.02,
                    marginHorizontal: widthScreen * 0.05,
                    marginLeft: widthScreen * 0.065,
                }}>
                    <Ionicons
                        name='ios-body' 
                        size={27}
                        color={colors.MAIN}
                          />
                    <Text style={{
                        marginLeft: 10,
                        fontFamily: "Poppins-Bold",
                        color: colors.MAIN,
                          }}>Force: {workout?.Force ? workout?.Force : 'None'}</Text>
                </View>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: heightScreen * 0.02,
                    marginHorizontal: widthScreen * 0.05,
                    marginLeft: widthScreen * 0.07,
                }}>
                    <FontAwesome5
                        name='fire-alt' 
                        size={27}
                        color={colors.MAIN}
                          />
                    <Text style={{
                        marginLeft: 10,
                        fontFamily: "Poppins-Bold",
                        color: colors.MAIN,
                          }}>Grips: {workout?.Grips ? workout?.Grips: 'None'}</Text>
                </View>
            </View>
              </View>
            <View style = {{flex: 1}}>
                <Accordion
                sections={SECTIONS}
                activeSections={activeSections}
                renderHeader={renderHeader}
                renderContent={renderContent}
                onChange={setActiveSections}
                containerStyle={{ marginTop:heightScreen * 0.05, }}
                underlayColor='transparent'
                touchableComponent={TouchableOpacity}
                sectionContainerStyle={{paddingBottom:20}}
            />
            </View>
        </ScrollView>
        <TrackExerciseModal
            large
            isVisible={isModalVisible}
            name={workout?.ExerciseName}
            getCalories={getCalories}
            onClose={() => {
                setModalVisible(false);
                setOpen(false);
                setLevel('normal');
            }}
        >
                <DropDownPicker
                open={open}
                value={level}
                items={LEVELS}
                setOpen={setOpen}
                setValue={setLevel}
                enableOnAndroid={true}
                  style={[styles.dropdown, {
                      backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
                      borderColor: open? colors.MAIN:"gray",
                      marginTop: heightScreen * 0.01,
                  }]}
                containerStyle={{
                    width: widthScreen * 0.4,
                    alignSelf: 'center',
                    height: heightScreen * 0.05,
                    backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
                }}
                textStyle={{marginLeft:2,fontSize: 17, fontWeight:'bold' , color: theme === 'dark' ? colors.WHITE : colors.BG}}
                listItemContainerStyle={{
                    borderRadius: 20,
                    borderBottomWidth: 1,
                    borderBottomColor:'gray',
                    width: widthScreen * 0.4,
                }}
                arrowIconStyle={{
                    tintColor: theme === 'dark' ? colors.WHITE : colors.BG,
                }}
                dropDownContainerStyle={{
                    marginTop: heightScreen * 0.02,
                    backgroundColor: theme === 'dark' ? colors.BG : colors.WHITE,
                    borderColor: theme === 'dark' ? colors.WHITE : colors.BG,
                    borderWidth: 0.5,
                }}
                theme={theme === 'dark' ? 'DARK' : 'LIGHT'}
                listMode='SCROLLVIEW'
            />
        </TrackExerciseModal>
    </View>
  )
}

export default WorkoutDetail

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.BG,
    },
    containerImg: {
        height: heightScreen * 0.4,
        width: widthScreen,
        borderRadius: 30,
    },
    statusbar: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: widthScreen * 0.05,
    },
    containerHeader: {
        borderRadius: 30,
        position: 'absolute',
        height: heightScreen * 0.4,
        width: widthScreen,
        backgroundColor: colors.BG,
        top: 0,
    },
    containerVideo: {
        marginVertical: heightScreen * 0.03,
    },
    backgroundVideo: {  
        marginLeft: widthScreen * 0.03,
        height: heightScreen * 0.23,
        width: widthScreen * 0.8,
        backgroundColor: colors.BG,
        borderRadius: 30,
    },
    containerBody: {
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    title: {
        marginLeft : widthScreen * 0.05,
        marginTop: heightScreen * 0.02,
        fontSize: 20,
        fontFamily: "Poppins-Bold",
        color: colors.WHITE,
    },
    subtitle: {
        marginLeft: widthScreen * 0.05,
        marginTop: heightScreen * 0.01,
        fontSize: 13,
        fontFamily: "Poppins-Bold",
        color: colors.MAIN,
    },
    detail: {
        flex: 1,
        backgroundColor: colors.SILVER,
        borderRadius: 30,
        marginTop: heightScreen * 0.02,
        padding: heightScreen * 0.015,
        marginHorizontal: widthScreen * 0.05,
    },
    content: {
        marginHorizontal: widthScreen * 0.05,
        textAlign: 'justify',
        fontFamily: "Poppins-Regular",
        color: colors.WHITE,
    },
    readmore: {
        marginHorizontal: widthScreen * 0.05,
        textAlign: 'right',
        fontFamily: "Poppins-Regular",
        color: colors.MAIN,
        fontSize: 13,
    },
    containerContent: {
        flex: 1,
        backgroundColor: colors.BG,
    },
})
