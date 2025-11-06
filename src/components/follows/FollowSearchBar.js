import React from 'react';
import { StyleSheet, View, Text, TextInput, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../../theme/design-tokens';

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
                    placeholderTextColor={Colors.text.secondary}
                    style={styles.input}
                />
                <Feather name="search" size={18} color={Colors.text.secondary} />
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
        marginBottom: Spacing.xl,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background.input,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border.default,
        paddingHorizontal: Spacing.md,
        height: 48,
        gap: Spacing.sm,
    },
    input: {
        flex: 1,
        color: Colors.text.primary,
        fontSize: Typography.bodyLarge.fontSize,
    },
    dropdown: {
        marginTop: Spacing.xs,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border.default,
        backgroundColor: Colors.background.secondary,
        maxHeight: 220,
        overflow: 'hidden',
        elevation: 4,
    },
    suggestionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    suggestionPressed: {
        backgroundColor: Colors.background.card,
    },
    suggestionText: {
        color: Colors.text.primary,
        fontSize: Typography.bodyLarge.fontSize,
    },
    suggestionTextContainer: {
        flexDirection: 'column',
    },
    suggestionMeta: {
        color: Colors.text.secondary,
        fontSize: Typography.label.fontSize,
        fontStyle: 'italic',
    },
    suggestionAction: {
        color: Colors.text.secondary,
        fontSize: Typography.label.fontSize,
    },
    separator: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: Colors.border.default,
        opacity: 0.6,
    },
});
