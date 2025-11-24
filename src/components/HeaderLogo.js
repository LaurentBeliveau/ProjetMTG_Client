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
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    img: {
        width: '100%',
        aspectRatio: 1,
        maxWidth: 320,
        maxHeight:250
    },
    alt: {display: 'none'}
});
