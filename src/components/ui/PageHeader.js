import React from 'react';
import { View, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {useRouter} from 'expo-router';
import colors from "../../theme/colors";

export default function AppHeader() {
    const router = useRouter();
    return (
        <View style={styles.container}>
            {/* Left: Logo */}
            <Image
                source={require('../../../assets/logo/Icon_commander_ledger.png')}
                style={styles.logo}
                resizeMode="contain"
            />

            {/* Right: Back Button */}

            <TouchableOpacity style={styles.backButton} onPress={() => router.push('/')}>
                <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 10,
        marginBottom: 10,
        backgroundColor: colors.background,
    },
    logo: {
        width: 70,
        height: 70,
    },
    backButton: {
        backgroundColor: colors.surface,
        borderRadius: 10,
        padding: 8,
    },
});
