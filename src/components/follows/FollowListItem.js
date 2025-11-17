import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Spacing, Typography, BorderRadius } from '../../theme/design-tokens';
import colors from '../../theme/colors';

export function FollowListItem({
    follow,
    onViewStats,
    onRemovePress,
    privateLabel,
    publicLabel,
    viewStatsLabel,
    removeLabel,
}) {
    const isPrivate = follow.isPrivate;

    return (
        <View style={styles.container}>
            <View style={styles.info}>
                <Text style={styles.name}>{follow.username}</Text>
                <View
                    style={[
                        styles.badge,
                        isPrivate ? styles.privateBadge : styles.publicBadge,
                    ]}
                >
                    <Text
                        style={[
                            styles.badgeText,
                            isPrivate ? styles.badgeTextPrivate : styles.badgeTextPublic,
                        ]}
                    >
                        {isPrivate ? privateLabel : publicLabel}
                    </Text>
                </View>
            </View>

            <View style={styles.actions}>
                <Pressable
                    disabled={isPrivate}
                    style={({ pressed }) => [
                        styles.statsButton,
                        pressed && !isPrivate && styles.statsButtonPressed,
                        isPrivate && styles.statsButtonDisabled,
                    ]}
                    onPress={() => !isPrivate && onViewStats(follow)}
                    accessibilityLabel={`${viewStatsLabel} ${follow.username}`}
                >
                    <Feather name="bar-chart-2" size={16} color={colors.text} />
                    <Text style={styles.statsButtonText}>{viewStatsLabel}</Text>
                </Pressable>

                <Pressable
                    onPress={() => onRemovePress(follow)}
                    accessibilityLabel={`${removeLabel} ${follow.username}`}
                >
                    {({ pressed }) => (
                        <View style={[styles.removeButton, pressed && styles.removeButtonPressed]}>
                            <Feather
                                name="x"
                                size={16}
                                color={pressed ? colors.accent : colors.background}
                            />
                        </View>
                    )}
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
        backgroundColor: colors.surfaceHover,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: colors.accent,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        gap: Spacing.md,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 5,
        elevation: 2,
    },
    info: {
        flex: 1,
        flexDirection: 'column',
        gap: Spacing.xs,
    },
    name: {
        color: colors.text,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '700',
    },
    badge: {
        alignSelf: 'flex-start',
        borderRadius: BorderRadius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderWidth: 1,
    },
    privateBadge: {
        backgroundColor: 'rgba(216, 176, 62, 0.16)',
        borderColor: colors.accent,
    },
    publicBadge: {
        backgroundColor: 'rgba(124, 187, 98, 0.16)',
        borderColor: 'rgba(124, 187, 98, 0.7)',
    },
    badgeText: {
        fontSize: Typography.label.fontSize,
        fontWeight: '700',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    badgeTextPrivate: {
        color: colors.accent,
    },
    badgeTextPublic: {
        color: colors.text,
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
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.xs,
        paddingHorizontal: Spacing.sm,
        borderWidth: 1,
        borderColor: colors.accent,
    },
    statsButtonPressed: {
        backgroundColor: colors.surfaceHover,
    },
    statsButtonText: {
        color: colors.text,
        fontSize: Typography.label.fontSize,
        fontWeight: '600',
    },
    removeButton: {
        width: 32,
        height: 32,
        borderRadius: BorderRadius.full,
        backgroundColor: colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.accent,
    },
    removeButtonPressed: {
        backgroundColor: colors.text,
        borderColor: colors.text,
    },
    statsButtonDisabled: {
        opacity: 0.4,
    }
});
