import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../../theme/colors';

export default function UserStatsBox({ username, winRate, timePerTour }) {
    const formattedWinRate = `${Math.round(winRate * 100)}%`;
    const rawTime = `${timePerTour}`;
    const formattedTime = rawTime.endsWith('s') ? rawTime : `${rawTime}s`;

    return (
        <View style={styles.card}>
            <View style={styles.headerRow}>
                <Text style={styles.username}>{username}</Text>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>Privé</Text>
                </View>
            </View>

            <View style={styles.statGrid}>
                <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Win rate</Text>
                    <Text style={styles.statValue}>{formattedWinRate}</Text>
                </View>
                <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Temps / tour</Text>
                    <Text style={styles.statValue}>{formattedTime}</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: '100%',
        backgroundColor: colors.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.accent,
        padding: 20,
        gap: 16,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 4,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    username: {
        color: colors.text,
        fontSize: 20,
        fontWeight: '700',
    },
    badge: {
        backgroundColor: colors.accent,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 999,
    },
    badgeText: {
        color: colors.background,
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    statGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 16,
    },
    statItem: {
        flex: 1,
        backgroundColor: colors.surfaceHover,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
    },
    statLabel: {
        color: colors.secondaryText,
        fontSize: 12,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
        marginBottom: 8,
    },
    statValue: {
        color: colors.text,
        fontSize: 18,
        fontWeight: '700',
    },
});
