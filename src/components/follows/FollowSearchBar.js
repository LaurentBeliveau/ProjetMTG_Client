import React from 'react';
import { StyleSheet, View, Text, TextInput, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Spacing, Typography, BorderRadius } from '../../theme/design-tokens';
import colors from '../../theme/colors';

const MAX_VISIBLE = 6;

export function FollowSearchBar({
    value,
    onChangeText,
    placeholder,
    suggestions,
    onSelectSuggestion,
    privateLabel,
    publicLabel,
    followedIds,
    followLabel,
    unfollowLabel,
}) {
    const visibleSuggestions = suggestions.slice(0, MAX_VISIBLE);

    return (
        <View style={styles.wrapper}>
            <View style={styles.inputRow}>
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={colors.secondaryText}
                    style={styles.input}
                />
                <Feather name="search" size={18} color={colors.secondaryText} />
            </View>

            {visibleSuggestions.length > 0 && (
                <View style={styles.dropdown}>
                    {visibleSuggestions.map((item, index) => {
                        const isFollowing = followedIds?.has?.(item.uuid);
                        return (
                            <View key={item.id ?? item.uuid ?? item.username}>
                                <Pressable
                                    style={({ pressed }) => [
                                        styles.suggestionRow,
                                        pressed && styles.suggestionPressed,
                                    ]}
                                    onPress={() => onSelectSuggestion(item)}
                                >
                                    <View style={styles.suggestionTextContainer}>
                                        <Text style={styles.suggestionText}>{item.username}</Text>
                                        <Text style={styles.suggestionMeta}>
                                            {item.isPrivate ? privateLabel : publicLabel}
                                        </Text>
                                    </View>
                                    <Text style={styles.suggestionAction}>
                                        {isFollowing ? unfollowLabel : followLabel}
                                    </Text>
                                </Pressable>
                                {index < visibleSuggestions.length - 1 && (
                                    <View style={styles.separator} />
                                )}
                            </View>
                        );
                    })}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        gap: Spacing.sm,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceHover,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: colors.accent,
        paddingHorizontal: Spacing.md,
        height: 48,
        gap: Spacing.sm,
    },
    input: {
        flex: 1,
        color: colors.text,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '600',
    },
    dropdown: {
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: colors.accent,
        backgroundColor: colors.surface,
        maxHeight: 220,
        overflow: 'hidden',
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },
    suggestionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        backgroundColor: colors.surface,
    },
    suggestionPressed: {
        backgroundColor: colors.surfaceHover,
    },
    suggestionText: {
        color: colors.text,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '600',
    },
    suggestionTextContainer: {
        flexDirection: 'column',
        gap: Spacing.xs,
    },
    suggestionMeta: {
        color: colors.secondaryText,
        fontSize: Typography.label.fontSize,
        letterSpacing: 0.3,
        textTransform: 'uppercase',
    },
    suggestionAction: {
        color: colors.accent,
        fontSize: Typography.label.fontSize,
        fontWeight: '700',
        letterSpacing: 0.4,
        textTransform: 'uppercase',
    },
    separator: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.accent,
        opacity: 0.4,
    },
});
