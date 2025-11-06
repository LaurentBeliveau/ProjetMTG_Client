import React from 'react';
import { StyleSheet, View } from 'react-native';
import { FollowListItem } from './FollowListItem';
import { Spacing } from '../../theme/design-tokens';

export function FollowList({ follows, onViewStats, onRemovePress, privateLabel, publicLabel, viewStatsLabel, removeLabel }) {
    return (
        <View style={styles.list}>
            {follows.map((follow) => (
                <FollowListItem
                    key={follow.id ?? follow.uuid}
                    follow={follow}
                    onViewStats={onViewStats}
                    onRemovePress={onRemovePress}
                    privateLabel={privateLabel}
                    publicLabel={publicLabel}
                    viewStatsLabel={viewStatsLabel}
                    removeLabel={removeLabel}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    list: {
        gap: Spacing.md,
    },
});
