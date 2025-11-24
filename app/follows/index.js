import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, ScrollView, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from '../../src/i18n/I18nProvider';
import { Spacing, Typography, BorderRadius } from '../../src/theme/design-tokens';
import { AppHeader } from '../../src/components/AppHeader';
import { FollowSearchBar } from '../../src/components/follows/FollowSearchBar';
import { FollowList } from '../../src/components/follows/FollowList';
import Dialog from '../../src/components/follows/DialogPopUp';
import { useApiClient } from '../../src/hook/useApiClient';
import { useAuth } from '../../src/context/AuthContext';
import colors from '../../src/theme/colors';



export default function FollowsScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { friend, userApi } = useApiClient();
    const friendRef = useRef(friend);
    friendRef.current = friend;
    const userApiRef = useRef(userApi);
    userApiRef.current = userApi;
    const { user } = useAuth();

    const [query, setQuery] = useState('');
    const [follows, setFollows] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [followToRemove, setFollowToRemove] = useState(null);
    const [showHelp, setShowHelp] = useState(false);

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
            const { data, error } = await userApiRef.current.getUsers();
            if (!isActive) return;
            if (!error && Array.isArray(data)) {
                const normalized = data.map((item, index) => mapFollow(item, index));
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
            router.push(`/friendStats?uuid=${targetUser.uuid}`);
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
        console.log(error)
        if (!error) {
            setFollows((prev) => prev.filter((f) => f.id !== identifier && f.uuid !== identifier));
        }
        setFollowToRemove(null);
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
            <AppHeader onBack={() => router.back()} />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerSection}>
                    <View style={styles.titleRow}>
                        <Text style={styles.title}>{t('follows.listTitle')}</Text>

                        <Text
                            style={styles.helpButton}
                            onPress={() => setShowHelp(true)}
                        >
                            ?
                        </Text>
                    </View>

                    <Text style={styles.subtitle}>{t('follows.body')}</Text>
                    <View style={styles.accentLine} />
                </View>

                <View style={styles.card}>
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

                    {isLoading ? (
                        <View style={styles.loaderContainer}>
                            <ActivityIndicator color={colors.accent} />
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
            <Dialog
                visible={showHelp}
                onClose={() => setShowHelp(false)}
                title={t('follows.helpTitle')}
                actions={[
                    {
                        label: t('follows.button.close'),
                        variant: 'primary',
                        onPress: () => setShowHelp(false),
                    },
                ]}
            >
                <Text style={{ color: colors.text }}>
                    {t('follows.helpDescription')}
                </Text>
            </Dialog>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollView: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 380,
        alignSelf: 'center',
        paddingHorizontal: Spacing.xl,
        paddingBottom: Spacing.xxxl,
        paddingTop: Spacing.xl,
        gap: Spacing.xl,
        alignItems: 'center',
    },
    headerSection: {
        alignItems: 'center',
        gap: Spacing.sm,
    },
    title: {
        color: colors.accent,
        fontSize: Typography.h2.fontSize + 2,
        fontWeight: '800',
        letterSpacing: 0.8,
        textTransform: 'uppercase',
        textAlign: 'center',
    },
    subtitle: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        maxWidth: 320,
    },
    accentLine: {
        width: 120,
        height: 2,
        backgroundColor: colors.accent,
        opacity: 0.6,
        borderRadius: 1,
    },
    card: {
        width: '100%',
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: colors.accent,
        padding: Spacing.lg,
        gap: Spacing.lg,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 2,
    },
    loaderContainer: {
        paddingVertical: Spacing.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyState: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        marginTop: Spacing.md,
    },

    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },

    helpButton: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: colors.accent,
        color: 'white',
        textAlign: 'center',
        lineHeight: 18,
        fontSize: 12,
        fontWeight: '800',
    },
});
