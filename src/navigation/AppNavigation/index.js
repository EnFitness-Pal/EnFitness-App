import { StatusBar, StyleSheet, View } from 'react-native'
import React, { useContext, useEffect } from 'react'
import InfoNavigation from '../infomation'
import AppStack from '../AppStack'
import { AuthContext } from '../../context/AuthContext'
import { NavigationContainer } from '@react-navigation/native'
import { useSelector } from 'react-redux'
import Loading from '../../components/Loading'

const AppNavigation = () => {
    const { starting, loading, signedIn } = useContext(AuthContext);
    const theme = useSelector(state => state.state.theme);
    useEffect(()=>{
        if (theme === 'dark'){
            StatusBar.setBarStyle('light-content');
        } else {
            StatusBar.setBarStyle('dark-content');
        }
    },[theme])

    if (starting) {
        return <Loading />;
    }
    return (
        <>
            <NavigationContainer>
                {signedIn ? <AppStack /> : <InfoNavigation />}
            </NavigationContainer>
            {/* On top, not instead: unmounting the screens loses what was typed. */}
            {loading ? <View style={StyleSheet.absoluteFill}><Loading /></View> : null}
        </>
    )
}

export default AppNavigation
