import React from 'react';
import {Image, Text, View, StyleSheet} from 'react-native';

export default function HeaderLogo() {
    return (<View style={styles.wrap}>
        <Image
            resizeMode="contain"
            source={require('../../assets/logo/commander-ledger.png')}
            style={styles.img}/>
        <Text style={styles.alt}>COMMANDER{''}LEDGER</Text>
    </View>);
}
const styles = StyleSheet.create({
    wrap: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24
    },
    img: {
        width: '85%',
        aspectRatio: 1,
        maxWidth: 320
    },
    alt: {display: 'none'}
});
