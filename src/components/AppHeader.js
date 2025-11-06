import React from 'react';
import { StyleSheet, View, Pressable, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius } from '../theme/design-tokens';

const logo = require('../../assets/logo/Icon_commander_ledger.png');

export function AppHeader({ onBack }) {
    const insets = useSafeAreaInsets();
    return (
        <View style={[styles.wrapper, { paddingTop: insets.top + Spacing.md }]}>
            <View style={styles.row}>
                <Image
                    source={logo}
                    style={styles.logo}
                    accessibilityIgnoresInvertColors
                    resizeMode="contain"
                />

                <View style={styles.spacer} />

                <Pressable
                    style={({ pressed }) => [
                        styles.backButton,
                        pressed && styles.backButtonPressed,
                    ]}
                    onPress={onBack}
                    accessibilityLabel="Go back"
                >
                    <Feather name="arrow-left" size={18} color={Colors.text.primary} />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        paddingBottom: Spacing.lg,
        paddingHorizontal: Spacing.xl,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    spacer: {
        flex: 1,
    },
    logo: {
        width: 75,
        height: 75,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    backButtonPressed: {
        backgroundColor: Colors.primaryPressed,
    },
});
