import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../../theme/design-tokens';

export function FollowListItem({ follow, onViewStats, onRemovePress, privateLabel, publicLabel, viewStatsLabel, removeLabel }) {
    return (
        <View style={styles.container}>
            <View style={styles.info}>
                <Text style={styles.name}>{follow.username}</Text>
                <Text style={styles.status}>
                    {follow.isPrivate ? privateLabel : publicLabel}
                </Text>
            </View>
            <View style={styles.actions}>
                <Pressable
                    style={({ pressed }) => [
                        styles.statsButton,
                        pressed && styles.statsButtonPressed,
                    ]}
                    onPress={() => onViewStats(follow)}
                    accessibilityLabel={`${viewStatsLabel} ${follow.username}`}
                >
                    <Feather name="bar-chart-2" size={16} color={Colors.text.primary} />
                    <Text style={styles.statsButtonText}>{viewStatsLabel}</Text>
                </Pressable>
                <Pressable
                    style={({ pressed }) => [
                        styles.removeButton,
                        pressed && styles.removeButtonPressed,
                    ]}
                    onPress={() => onRemovePress(follow)}
                    accessibilityLabel={`${removeLabel} ${follow.username}`}
                >
                    <Feather name="x" size={16} color={Colors.text.primary} />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.background.card,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border.default,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
    },
    info: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    name: {
        color: Colors.text.primary,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '600',
    },
    status: {
        color: Colors.text.secondary,
        fontSize: Typography.label.fontSize,
        fontStyle: 'italic',
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    statsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        backgroundColor: Colors.background.input,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.xs,
        paddingHorizontal: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border.default,
    },
    statsButtonPressed: {
        backgroundColor: Colors.background.secondary,
    },
    statsButtonText: {
        color: Colors.text.primary,
        fontSize: Typography.label.fontSize,
        fontWeight: '600',
    },
    removeButton: {
        width: 32,
        height: 32,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    removeButtonPressed: {
        backgroundColor: Colors.primaryPressed,
    },
});
