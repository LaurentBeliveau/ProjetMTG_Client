import React from 'react';
import {Platform, Pressable, StyleSheet, Text} from 'react-native';
import colors from '../theme/colors';

export default function ActionButton({label, onPress}) {
    return (<Pressable onPress={onPress} style={({pressed}) => [styles.btn, pressed && styles.pressed]}>
        <Text style={styles.text}>{label}</Text></Pressable>);
}
const styles = StyleSheet.create({
    btn: {
        backgroundColor: colors.surface,
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: colors.shadow,
        shadowOpacity: 1,
        shadowRadius: 12,
        shadowOffset: {width: 0, height: 4},
        elevation: 4
    },
    pressed: {backgroundColor: colors.surfaceHover},
    text: {
        color: colors.text,
        fontSize: 18,
        fontWeight: '600',
        letterSpacing: 0.4,
        fontFamily: Platform.select({
            ios: 'SFProDisplay-Semibold',
            android: 'Inter-SemiBold',
            default: 'System'
        })
    }
});
