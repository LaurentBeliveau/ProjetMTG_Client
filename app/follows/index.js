import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, ScrollView, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from '../../src/i18n/I18nProvider';
import { Colors, Spacing, Typography } from '../../src/theme/design-tokens';
import { AppHeader } from '../../src/components/AppHeader';
import { FollowSearchBar } from '../../src/components/follows/FollowSearchBar';
import { FollowList } from '../../src/components/follows/FollowList';
import Dialog from '../../src/components/DialogPopUp';
import { useApiClient } from '../../src/hook/useApiClient';
import { useAuth } from '../../src/context/AuthContext';

export default function FollowsScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { friend } = useApiClient();
    const friendRef = useRef(friend);
    friendRef.current = friend;
    const { user } = useAuth();

    const [query, setQuery] = useState('');
    const [follows, setFollows] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [followToRemove, setFollowToRemove] = useState(null);

    const mapFollow = useCallback((item, index) => {
        const uuid =
            item?.uuid ??
            item?.id ??
            item?.user_uuid ??
            item?.user_uuid_2 ??
            `friend-${index}`;
        return {
            id: item?.id ?? uuid,
            uuid,
            username: item?.username ?? item?.name ?? 'Unknown',
            isPrivate: Boolean(item?.isPrivate ?? item?.is_private ?? false),
        };
    }, []);

    const refreshFollows = useCallback(async () => {
        setIsLoading(true);
        const { data, error } = await friendRef.current.getFriends();
        if (!error && Array.isArray(data)) {
            setFollows(data.map(mapFollow));
        }
        setIsLoading(false);
    }, [mapFollow]);

    useEffect(() => {
        refreshFollows();
    }, [refreshFollows]);

    useEffect(() => {
        let isActive = true;
        const fetchSuggestions = async () => {
            const trimmed = query.trim();
            if (!trimmed) {
                setSearchResults([]);
                return;
            }
            const { data, error } = await friendRef.current.getFriends();
            if (!isActive) return;
            if (!error && Array.isArray(data)) {
                const normalized = data.map(mapFollow);
                const lowered = trimmed.toLowerCase();
                setSearchResults(
                    normalized.filter((user) =>
                        user.username.toLowerCase().includes(lowered)
                    )
                );
            } else {
                setSearchResults([]);
            }
        };
        fetchSuggestions();
        return () => {
            isActive = false;
        };
    }, [query, mapFollow]);

    const suggestions = useMemo(() => {
        if (!query.trim()) {
            return [];
        }
        return searchResults;
    }, [searchResults, query]);

    const followedIds = useMemo(() => new Set(follows.map((f) => f.uuid)), [follows]);

    const handleSelectSuggestion = (user) => {
        const existing = follows.find((f) => f.uuid === user.uuid);
        if (existing) {
            setFollowToRemove(existing);
            setSelectedUser(null);
        } else {
            setSelectedUser(user);
        }
        setQuery('');
    };

    const handleFollow = async (targetUser) => {
        if (!user?.id || !targetUser?.uuid) {
            setSelectedUser(null);
            return;
        }
        const { error } = await friendRef.current.addFriend(user.id, targetUser.uuid);
        if (!error) {
            setFollows((prev) => {
                if (prev.some((f) => f.uuid === targetUser.uuid)) {
                    return prev;
                }
                return [targetUser, ...prev];
            });
        }
        setSelectedUser(null);
    };

    const handleViewStats = (targetUser) => {
        if (targetUser?.uuid) {
            router.push(`/stats/${targetUser.uuid}`);
        }
        setSelectedUser(null);
    };

    const handleRemoveFollow = async (target) => {
        const identifier = target?.id ?? target?.uuid;
        if (!identifier) {
            setFollowToRemove(null);
            return;
        }
        const { error } = await friendRef.current.deleteFriend(identifier);
        if (!error) {
            setFollows((prev) => prev.filter((f) => f.id !== identifier && f.uuid !== identifier));
        }
        setFollowToRemove(null);
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
            <AppHeader onBack={() => router.back()} />
            <View style={styles.page}>
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.contentCard}>
                        <FollowSearchBar
                            value={query}
                            onChangeText={setQuery}
                            placeholder={t('follows.searchPlaceholder')}
                            suggestions={suggestions}
                            onSelectSuggestion={handleSelectSuggestion}
                            privateLabel={t('follows.dropdown.private')}
                            publicLabel={t('follows.dropdown.public')}
                            followedIds={followedIds}
                            followLabel={t('follows.actions.follow')}
                            unfollowLabel={t('follows.actions.remove')}
                        />

                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>{t('follows.listTitle')}</Text>
                            <Text style={styles.sectionSubtitle}>{t('follows.body')}</Text>
                        </View>

                        {isLoading ? (
                            <View style={styles.loaderContainer}>
                                <ActivityIndicator color={Colors.primary} />
                            </View>
                        ) : follows.length === 0 ? (
                            <Text style={styles.emptyState}>{t('follows.empty')}</Text>
                        ) : (
                            <FollowList
                                follows={follows}
                                onViewStats={handleViewStats}
                                onRemovePress={setFollowToRemove}
                                privateLabel={t('follows.status.private')}
                                publicLabel={t('follows.status.public')}
                                viewStatsLabel={t('follows.actions.viewStats')}
                                removeLabel={t('follows.actions.remove')}
                            />
                        )}
                    </View>
                </ScrollView>
            </View>

            <Dialog
                visible={Boolean(selectedUser && !selectedUser.isPrivate)}
                onClose={() => setSelectedUser(null)}
                title={t('follows.dialog.publicTitle', { name: selectedUser?.username ?? '' })}
                actions={[
                    {
                        label: t('follows.actions.follow'),
                        variant: 'primary',
                        onPress: () => handleFollow(selectedUser),
                    },
                    {
                        label: t('follows.actions.viewStats'),
                        variant: 'primary',
                        onPress: () => handleViewStats(selectedUser),
                    },
                ]}
            />

            <Dialog
                visible={Boolean(selectedUser && selectedUser.isPrivate)}
                onClose={() => setSelectedUser(null)}
                title={t('follows.dialog.privateTitle', { name: selectedUser?.username ?? '' })}
                actions={[
                    {
                        label: t('follows.actions.follow'),
                        variant: 'primary',
                        onPress: () => handleFollow(selectedUser),
                    },
                ]}
            />

            <Dialog
                visible={Boolean(followToRemove)}
                onClose={() => setFollowToRemove(null)}
                title={t('follows.dialog.removeTitle', { name: followToRemove?.username ?? '' })}
                actions={[
                    {
                        label: t('follows.actions.remove'),
                        variant: 'danger',
                        onPress: () => handleRemoveFollow(followToRemove),
                    },
                ]}
            />

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: Colors.background.primary,
    },
    page: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: Spacing.xxxl,
        gap: Spacing.xl,
        alignItems: 'stretch',
    },
    contentCard: {
        width: '100%',
        maxWidth: 420,
        alignSelf: 'center',
        gap: Spacing.xl,
    },
    loaderContainer: {
        paddingVertical: Spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sectionHeader: {
        gap: Spacing.sm,
    },
    sectionTitle: {
        color: Colors.text.primary,
        fontSize: Typography.h3.fontSize,
        fontWeight: Typography.h3.fontWeight,
    },
    sectionSubtitle: {
        color: Colors.text.secondary,
        fontSize: Typography.body.fontSize,
    },
    emptyState: {
        color: Colors.text.secondary,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        marginTop: Spacing.lg,
    },
});
