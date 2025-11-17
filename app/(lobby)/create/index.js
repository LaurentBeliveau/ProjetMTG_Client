import {ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from '../../../src/i18n/I18nProvider';
import colors from '../../../src/theme/colors';
import React, {useEffect, useMemo, useState} from "react";
import {useApiClient} from "../../../src/hook/useApiClient";
import PlayerBubble from "../../../src/components/game/PlayerBubble";
import {useRouter} from "expo-router";
import {AppHeader} from "../../../src/components/AppHeader";
import { BorderRadius, Spacing, Typography } from "../../../src/theme/design-tokens";
import { Button } from "../../../src/components/ui/button";
import { useAuth } from "../../../src/context/AuthContext";

const MAX_PLAYERS = 5;
const DEFAULT_ANON_DECK_ID = 9999;
const ANONYMOUS_COLORS = [
    '#FF7A18',
    '#FFB347',
    '#FFD93D',
    '#6BCB77',
    '#4D96FF',
    '#845EC2',
];

const pickColor = (usedColors) => {
    const available = ANONYMOUS_COLORS.filter((color) => !usedColors.includes(color));
    const source = available.length ? available : ANONYMOUS_COLORS;
    return source[Math.floor(Math.random() * source.length)];
};

const getPreviewImage = (count) => {
    switch (count) {
        case 2:
            return require('../../../assets/gamePreview/2_players.png');
        case 3:
            return require('../../../assets/gamePreview/3_players.png');
        case 4:
            return require('../../../assets/gamePreview/4_players.png');
        case 5:
            return require('../../../assets/gamePreview/5_players.png');
        default:
            return require('../../../assets/gamePreview/2_players.png');
    }
};

export default function CreateGameScreen() {
    const {t} = useTranslation();
    const router = useRouter();
    const { color, deck, game, player } = useApiClient();
    const { user } = useAuth();
    const [players, setPlayers] = useState([]);
    const [pin, setPin] = useState('316 002');
    const [anonCounter, setAnonCounter] = useState(1);
    const [colorOptions, setColorOptions] = useState([]);
    const [deckOptions, setDeckOptions] = useState([]);
    const [selectedColor, setSelectedColor] = useState(null);
    const [selectedDeckId, setSelectedDeckId] = useState(null);
    const [isLoadingOptions, setIsLoadingOptions] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [optionsError, setOptionsError] = useState(null);
    const [showSeatModal, setShowSeatModal] = useState(true);
    const [submitError, setSubmitError] = useState(null);

    const normalizedPin = (pin || '').toString().replace(/\s+/g, '');
    const formattedPin = normalizedPin
        ? normalizedPin.replace(/(.{3})/g, '$1 ').trim()
        : pin;

    useEffect(() => {
        let isMounted = true;
        const loadOptions = async () => {
            setIsLoadingOptions(true);
            try {
                const [{ data: fetchedColors, error: colorError }, { data: fetchedDecks, error: deckError }] =
                    await Promise.all([color.getColors(), deck.getDecks()]);

                if (!isMounted) {
                    return;
                }

                if (colorError || deckError) {
                    setOptionsError(t('create.optionsError'));
                    setColorOptions([]);
                    setDeckOptions([]);
                    return;
                }

                setOptionsError(null);
                setColorOptions(fetchedColors || []);
                setDeckOptions(fetchedDecks || []);

                if (!selectedColor && (fetchedColors || []).length) {
                    setSelectedColor(fetchedColors[0].hexadecimal);
                }
                if (!selectedDeckId && (fetchedDecks || []).length) {
                    setSelectedDeckId(fetchedDecks[0].id);
                }
            } catch (err) {
                if (!isMounted) {
                    return;
                }
                setOptionsError(t('create.optionsError'));
                setColorOptions([]);
                setDeckOptions([]);
            } finally {
                if (isMounted) {
                    setIsLoadingOptions(false);
                }
            }
        };

        loadOptions();
        return () => {
            isMounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const selectedDeck = useMemo(
        () => deckOptions.find((d) => d.id === selectedDeckId) || null,
        [deckOptions, selectedDeckId]
    );

    const fallbackDeckId = selectedDeck?.id || deckOptions?.[0]?.id || DEFAULT_ANON_DECK_ID;

    const addPlayer = () => {
        let added = false;
        setPlayers((prev) => {
            if (prev.length >= MAX_PLAYERS) {
                return prev;
            }
            const randomId = Date.now() + Math.floor(Math.random() * 1000);
            const color = pickColor(prev.map((p) => p.color));
            added = true;
            return [
                ...prev,
                {
                    id: randomId,
                    user_uuid: `u-anon-${randomId}`,
                    deck_id: fallbackDeckId,
                    deck: selectedDeck || deckOptions?.[0] || null,
                    color,
                    anonymous: true,
                    anonNumber: anonCounter,
                },
            ];
        });
        if (added) {
            setAnonCounter((prev) => prev + 1);
        }
    };

    const removePlayer = (id) => {
        setPlayers((prev) => prev.filter((p) => p.id !== id));
    };

    const movePlayer = (index, direction) => {
        setPlayers((prevPlayers) => {
            const target = index + direction;
            if (target < 0 || target >= prevPlayers.length) {
                return prevPlayers;
            }
            const updated = [...prevPlayers];
            [updated[index], updated[target]] = [updated[target], updated[index]];
            return updated;
        });
    };

    const confirmSeat = () => {
        if (!selectedColor) {
            return;
        }
        const playerUuid = user?.id ?? 'host-player';
        setPlayers((prev) => {
            const withoutExisting = prev.filter((p) => p.user_uuid !== playerUuid);
            const next = [
                {
                    id: Date.now(),
                    user_uuid: playerUuid,
                    username: user?.username ?? t('create.defaultHostName'),
                    deck_id: selectedDeck?.id || fallbackDeckId,
                    deck: selectedDeck || deckOptions?.[0] || null,
                    color: selectedColor,
                    anonymous: false,
                },
                ...withoutExisting,
            ];
            return next.slice(0, MAX_PLAYERS);
        });
        setShowSeatModal(false);
    };

    const renderColorChoice = (option) => {
        const isSelected = option.hexadecimal === selectedColor;
        return (
            <Pressable
                key={option.id}
                style={[
                    styles.colorChoice,
                    isSelected && styles.colorChoiceSelected,
                ]}
                onPress={() => setSelectedColor(option.hexadecimal)}
            >
                <View style={[styles.colorDot, { backgroundColor: option.hexadecimal }]} />
                <Text style={styles.colorName}>{option.name}</Text>
            </Pressable>
        );
    };

    const renderDeckChoice = (option) => {
        const label = option.info?.name || option.name;
        const isSelected = option.id === selectedDeckId;
        return (
            <Pressable
                key={option.id}
                style={[
                    styles.deckChoice,
                    isSelected && styles.deckChoiceSelected,
                ]}
                onPress={() => setSelectedDeckId(option.id)}
            >
                <Text style={styles.deckChoiceText}>{label}</Text>
                {option.info?.colors?.length > 0 && (
                    <View style={styles.deckColors}>
                        {option.info.colors.map((c, index) => (
                            <View
                                key={`${option.id}-${index}`}
                                style={[styles.deckColorDot, { backgroundColor: c.hex }]}
                            />
                        ))}
                    </View>
                )}
            </Pressable>
        );
    };

    const startGame = async () => {
        try {
            setSubmitError(null);
            const hostUuid = user?.id ?? 'host-player';
            const hostColor = selectedColor || colorOptions?.[0]?.hexadecimal || '#555555';
            const hostDeckId = selectedDeck?.id || deckOptions?.[0]?.id || fallbackDeckId;

            const ensureHost = () => {
                const hasHost = players.some((p) => p.user_uuid === hostUuid);
                if (hasHost) {
                    return players;
                }
                return [
                    {
                        id: `host-${Date.now()}`,
                        user_uuid: hostUuid,
                        username: user?.username ?? t('create.defaultHostName'),
                        deck_id: hostDeckId,
                        deck: selectedDeck || deckOptions?.[0] || null,
                        color: hostColor,
                        anonymous: false,
                    },
                    ...players,
                ];
            };

            const preparedPlayers = ensureHost();

            const mappedPlayers = preparedPlayers.map(p => ({
                user_uuid: p.user_uuid || hostUuid,
                deck_id: p.deck_id || hostDeckId,
                color: p.color || hostColor,
                anonymous: p.anonymous || false,
            }));

            if (!mappedPlayers.length) {
                setSubmitError(t('create.deckRequired'));
                return;
            }

            const payload = {
                players: mappedPlayers,
            };
            const { data, error } = await game.createGame(payload);

            if (error) {
                console.error('Error creating game:', error);
                setSubmitError(error);
                return;
            }

            if (data) {
                const nextPin = data.pin || data.id || pin;
                const sanitized = String(nextPin);
                setPin(sanitized);
                router.push(`/game/${sanitized.replace(/\s+/g, '')}`);
            }
        } catch (err) {
            console.error('Unexpected error creating game:', err);
            setSubmitError(err.message || t('create.deckRequired'));
        }
    };

    const refreshPlayers = async () => {
        if (!normalizedPin) {
            return;
        }
        setIsRefreshing(true);
        try {
            const { data: playersData, error: playersError } = await player.getPlayers(normalizedPin);
            if (playersError) {
                console.warn('Unable to refresh players:', playersError);
                return;
            }
            if (Array.isArray(playersData)) {
                setPlayers(
                    playersData.map((p, idx) => ({
                        id: p.id || idx,
                        user_uuid: p.user_uuid,
                        username: p.name || p.username,
                        deck_id: p.deck_id || fallbackDeckId,
                        deck: p.deck,
                        color: p.color || '#555555',
                        anonymous: Boolean(p.anonymous),
                    }))
                );
            }
        } catch (err) {
            console.warn('Unexpected refresh error:', err);
        } finally {
            setIsRefreshing(false);
        }
    };

    const playerCountLabel = t('create.playerCount', { count: players.length, max: MAX_PLAYERS });
    const canAddPlayer = players.length < MAX_PLAYERS;
    const canStartGame = players.length >= 2;
    const previewSource = getPreviewImage(players.length);

    return (
        <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
            <StatusBar style="light" />
            <AppHeader onBack={() => router.back()}/>

            <Modal visible={showSeatModal} transparent animationType="fade">
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <Pressable style={styles.modalClose} onPress={() => setShowSeatModal(false)}>
                            <Text style={styles.modalCloseText}>×</Text>
                        </Pressable>
                        <Text style={styles.modalTitle}>{t('create.chooseSeatTitle')}</Text>
                        <Text style={styles.modalSubtitle}>{t('create.chooseSeatSubtitle')}</Text>

                        {isLoadingOptions ? (
                            <View style={styles.modalLoading}>
                                <ActivityIndicator color={colors.accent} />
                                <Text style={styles.modalHint}>{t('create.loadingOptions')}</Text>
                            </View>
                        ) : optionsError ? (
                            <Text style={styles.errorText}>{optionsError}</Text>
                        ) : (
                            <>
                                <Text style={styles.modalLabel}>{t('create.selectColor')}</Text>
                                <View style={styles.choicesRow}>
                                    {colorOptions.length ? (
                                        colorOptions.map(renderColorChoice)
                                    ) : (
                                        <Text style={styles.modalHint}>{t('create.noColors')}</Text>
                                    )}
                                </View>

                                <Text style={styles.modalLabel}>{t('create.selectDeck')}</Text>
                                <View style={styles.deckChoices}>
                                    {deckOptions.length ? (
                                        deckOptions.map(renderDeckChoice)
                                    ) : (
                                        <Text style={styles.modalHint}>{t('create.noDecks')}</Text>
                                    )}
                                </View>
                            </>
                        )}

                        <Button
                            title={t('create.confirmSeat')}
                            onPress={confirmSeat}
                            disabled={!selectedDeck || !selectedColor || isLoadingOptions}
                            fullWidth
                            size="large"
                        />
                    </View>
                </View>
            </Modal>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerSection}>
                    <Text style={styles.title}>{t('create.title')}</Text>
                    <Text style={styles.subtitle}>{t('create.subtitle')}</Text>
                    <View style={styles.accentLine} />
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>{t('create.pinLabel')}</Text>
                    <Text style={styles.pinValue}>{formattedPin || '— — —'}</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>{t('create.previewTitle')}</Text>
                    <View style={styles.previewContainer}>
                        <Image
                            style={styles.previewImage}
                            source={previewSource}
                            resizeMode="cover"
                        />
                    </View>
                </View>

                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardLabel}>{t('create.playersTitle')}</Text>
                        <Text style={styles.cardMeta}>{playerCountLabel}</Text>
                    </View>
                    <Button
                        title={t('create.refresh')}
                        variant="primary"
                        fullWidth
                        onPress={refreshPlayers}
                        disabled={isRefreshing || !pin}
                        loading={isRefreshing}
                        style={styles.addPlayerButton}
                    />
                    {players.length ? (
                        <View style={styles.playerList}>
                            {players.map((item, index) => (
                                <PlayerBubble
                                    key={item.id}
                                    item={item}
                                    index={index}
                                    onRemove={removePlayer}
                                    onMove={movePlayer}
                                />
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.emptyState}>{t('create.empty')}</Text>
                    )}
                    {submitError && <Text style={styles.errorText}>{submitError}</Text>}
                    <Button
                        title={t('create.editSeat')}
                        variant="primary"
                        fullWidth
                        onPress={() => setShowSeatModal(true)}
                        style={styles.addPlayerButton}
                    />
                    <Button
                        title={canAddPlayer ? t('create.addPlayer') : t('create.limitReached')}
                        variant="primary"
                        fullWidth
                        disabled={!canAddPlayer}
                        onPress={addPlayer}
                        style={[styles.addPlayerButton, !canAddPlayer && styles.disabledButton]}
                    />
                </View>

                <Button
                    title={t('create.start')}
                    size="large"
                    fullWidth
                    onPress={startGame}
                    disabled={!canStartGame}
                />
            </ScrollView>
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
        maxWidth: 460,
        alignSelf: 'center',
        paddingHorizontal: Spacing.xl,
        paddingBottom: Spacing.xxxl,
        paddingTop: Spacing.xl,
        gap: Spacing.xl,
    },
    headerSection: {
        alignItems: 'center',
        gap: Spacing.sm,
    },
    title: {
        color: colors.accent,
        fontSize: Typography.h1.fontSize,
        fontWeight: '800',
        letterSpacing: 1,
        textTransform: 'uppercase',
        textAlign: 'center',
    },
    subtitle: {
        color: colors.secondaryText,
        fontSize: Typography.bodyLarge.fontSize,
        textAlign: 'center',
        lineHeight: 20,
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
        borderWidth: 1.5,
        borderColor: colors.accent,
        padding: Spacing.lg,
        gap: Spacing.md,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardLabel: {
        color: colors.secondaryText,
        fontSize: Typography.label.fontSize,
        letterSpacing: 0.6,
        textTransform: 'uppercase',
    },
    cardMeta: {
        color: colors.text,
        fontSize: Typography.body.fontSize,
        opacity: 0.8,
    },
    pinValue: {
        fontSize: 32,
        fontWeight: '700',
        letterSpacing: 4,
        textAlign: 'center',
        color: colors.text,
    },
    previewContainer: {
        width: '100%',
        height: 160,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        backgroundColor: colors.surfaceHover,
        borderWidth: 1,
        borderColor: `${colors.accent}33`,
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    playerList: {
        gap: Spacing.md,
    },
    emptyState: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        paddingVertical: Spacing.sm,
    },
    addPlayerButton: {
        backgroundColor: colors.accent,
        borderColor: colors.accent,
    },
    disabledButton: {
        opacity: 0.5,
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.xl,
    },
    modalCard: {
        width: '100%',
        maxWidth: 420,
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.xl,
        gap: Spacing.md,
        borderWidth: 1.5,
        borderColor: colors.accent,
    },
    modalClose: {
        position: 'absolute',
        top: Spacing.md,
        right: Spacing.md,
        padding: Spacing.xs,
    },
    modalCloseText: {
        color: colors.text,
        fontSize: 20,
        fontWeight: '700',
    },
    modalTitle: {
        color: colors.accent,
        fontSize: Typography.h2.fontSize,
        fontWeight: '800',
        letterSpacing: 0.8,
        textTransform: 'uppercase',
        textAlign: 'center',
    },
    modalSubtitle: {
        color: colors.secondaryText,
        fontSize: Typography.bodyLarge.fontSize,
        textAlign: 'center',
    },
    modalLabel: {
        color: colors.text,
        fontWeight: '700',
        letterSpacing: 0.6,
        fontSize: Typography.body.fontSize,
        textTransform: 'uppercase',
    },
    choicesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    colorChoice: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: `${colors.accent}44`,
        backgroundColor: colors.surfaceHover,
    },
    colorChoiceSelected: {
        borderColor: colors.accent,
        backgroundColor: `${colors.accent}22`,
    },
    colorDot: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: colors.background,
    },
    colorName: {
        color: colors.text,
        fontWeight: '600',
    },
    deckChoices: {
        gap: Spacing.sm,
    },
    deckChoice: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: `${colors.accent}44`,
        backgroundColor: colors.surfaceHover,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: Spacing.md,
    },
    deckChoiceSelected: {
        borderColor: colors.accent,
        backgroundColor: `${colors.accent}1a`,
    },
    deckChoiceText: {
        color: colors.text,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '700',
        flex: 1,
    },
    deckColors: {
        flexDirection: 'row',
        gap: 6,
    },
    deckColorDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: colors.background,
    },
    modalLoading: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.lg,
        gap: Spacing.sm,
    },
    modalHint: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
    },
    errorText: {
        color: '#ff6b6b',
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        fontWeight: '600',
    },
});
