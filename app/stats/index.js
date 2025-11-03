import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import colors from '../../src/theme/colors';

export default function StatsScreen() {
    return (<SafeAreaView style={styles.container}>
        <Text style={styles.title}>Stats</Text>
        <Text style={styles.body}>Track performance metrics here.</Text>
    </SafeAreaView>);
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: 24
    },
    title: {color: colors.text, fontSize: 24, fontWeight: '700', marginBottom: 12},
    body: {color: colors.secondaryText, fontSize: 16, textAlign: 'center'}
});
