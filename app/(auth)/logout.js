import React, {useEffect} from 'react';
import {StyleSheet, Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter} from 'expo-router';
import colors from '../../src/theme/colors';

export default function LogoutScreen() {
    const router = useRouter();
    useEffect(() => {
        const timeout = setTimeout(() => router.replace('/'), 1500);
        return () => clearTimeout(timeout);
    }, [router]);
    return (<SafeAreaView style={styles.container}>
        <Text style={styles.title}>Logging out...</Text>
        <Text style={styles.body}>You will be redirected shortly.</Text>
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
