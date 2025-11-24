import {ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from '../../../src/i18n/I18nProvider';
import colors from '../../../src/theme/colors';
import React, {useCallback, useEffect, useMemo, useState} from "react";
import {useApiClient} from "../../../src/hook/useApiClient";
import PlayerBubble from "../../../src/components/game/PlayerBubble";
import {useRouter} from "expo-router";
import {AppHeader} from "../../../src/components/AppHeader";
import { BorderRadius, Spacing, Typography } from "../../../src/theme/design-tokens";
import { Button } from "../../../src/components/ui/button";
import { useAuth } from "../../../src/context/AuthContext";
import { setPlayersList } from "../../../src/lib/playerStore";

const MAX_PLAYERS = 5;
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
    const [pin, setPin] = useState('');
    const [gameId, setGameId] = useState(null);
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

    const selectedDeck = useMemo(
        () => deckOptions.find((d) => d.id === selectedDeckId) || null,
        [deckOptions, selectedDeckId]
    );

    const normalizedPin = (pin || '').toString().replace(/\s+/g, '');
    const formattedPin = normalizedPin
        ? normalizedPin.replace(/(.{3})/g, '$1 ').trim()
        : pin;

    const mapPlayersFromApi = useCallback(
        (playersData) =>
            playersData.map((p, idx) => ({
                id: p.id || idx,
                user_uuid: p.user_uuid,
                username: p.user?.username || p.name || p.username || `Player ${idx + 1}`,
                deck_id: p.deck_id || selectedDeck?.id || deckOptions?.[0]?.id || null,
                deck: p.deck,
                color: p.color || '#555555',
                anonymous: Boolean(p.anonymous),
            })),
        [deckOptions, selectedDeck]
    );

    useEffect(() => {
        let isMounted = true;
        const extractPin = (data) =>
            data?.pin ||
            data?.game_pin ||
            data?.game?.pin ||
            data?.data?.pin ||
            data?.code ||
            data?.id ||
            data?.game_id;
        const extractId = (data) =>
            data?.id ||
            data?.game_id ||
            data?.game?.id ||
            data?.data?.id ||
            data?.data?.game_id;

        const loadOptionsAndCreateLobby = async () => {
            setIsLoadingOptions(true);
            try {
                const [{ data: fetchedColors, error: colorError }, { data: fetchedDecks, error: deckError }] =
                    await Promise.all([color.getColors(), deck.getDecks()]);

                if (!isMounted) {
                    return;
                }

                if (!colorError && !deckError) {
                    // Deduplicate colors by hexadecimal to avoid doubles
                    const uniqueColorsMap = new Map();
                    (fetchedColors || []).forEach((c) => {
                        if (!uniqueColorsMap.has(c.hexadecimal)) {
                            uniqueColorsMap.set(c.hexadecimal, c);
                        }
                    });

                    setOptionsError(null);
                    setColorOptions(Array.from(uniqueColorsMap.values()));
                    setDeckOptions(fetchedDecks || []);

                    if (!selectedColor && (fetchedColors || []).length) {
                        setSelectedColor(fetchedColors[0].hexadecimal);
                    }
                    if (!selectedDeckId && (fetchedDecks || []).length) {
                        setSelectedDeckId(fetchedDecks[0].id);
                    }
                } else {
                    setOptionsError(t('create.optionsError'));
                    setColorOptions([]);
                    setDeckOptions([]);
                }

                // Always create a fresh lobby to get pin/id
                const { data, error } = await game.createGame({});
                if (!isMounted) return;
                if (error || !data) {
                    setSubmitError(error || t('create.optionsError'));
                } else {
                    const nextPin = extractPin(data);
                    const nextId = extractId(data);
                    if (nextPin) setPin(String(nextPin));
                    if (nextId) setGameId(String(nextId));
                }
            } catch (err) {
                if (!isMounted) {
                    return;
                }
                setOptionsError(t('create.optionsError'));
                setColorOptions([]);
                setDeckOptions([]);
                setSubmitError(err.message || t('create.optionsError'));
            } finally {
                if (isMounted) {
                    setIsLoadingOptions(false);
                }
            }
        };

        loadOptionsAndCreateLobby();
        return () => {
            isMounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const createLobby = async () => {
            if (isRefreshing || isLoadingOptions) {
                return;
            }
            try {
                setIsRefreshing(true);
                const { data, error } = await game.createGame({});
                if (error || !data) {
                    setSubmitError(error || t('create.optionsError'));
                    return;
                }
                if (data.pin) {
                    setPin(String(data.pin));
                }
                if (data.id) {
                    setGameId(String(data.id));
                }
            } catch (err) {
                setSubmitError(err.message || t('create.optionsError'));
            } finally {
                setIsRefreshing(false);
            }
        };

        createLobby();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const addPlayer = () => {
        setPlayers((prev) => {
            if (prev.length >= MAX_PLAYERS) {
                return prev;
            }
            const newAnonNumber = anonCounter;
            const randomId = Date.now() + Math.floor(Math.random() * 1000);
            const color = pickColor(prev.map((p) => p.color));
            setAnonCounter((prev) => prev + 1);
            return [
                ...prev,
                {
                    id: randomId,
                    user_uuid: `u-anon-${randomId}`,
                    deck_id: null,
                    deck: null,
                    color,
                    anonymous: true,
                    anonNumber: newAnonNumber,
                    username: `${t('create.anonymousPrefix')} ${newAnonNumber}`,
                },
            ];
        });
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

    const confirmSeat = async () => {
        const fallbackDeckId = selectedDeck?.id || deckOptions?.[0]?.id || null;
        if (!selectedColor || !fallbackDeckId) {
            setSubmitError(t('create.deckRequired'));
            return;
        }
        const playerUuid = user?.id ?? 'host-player';
        const existingPlayer = players.find((p) => p.user_uuid === playerUuid);
        const deckId = fallbackDeckId;
        const targetPin = normalizedPin || gameId;

        let seatPlayer = {
            id: existingPlayer?.id || Date.now(),
            user_uuid: playerUuid,
            username: user?.username ?? t('create.defaultHostName'),
            deck_id: deckId,
            deck: selectedDeck || deckOptions?.[0] || null,
            color: selectedColor,
            anonymous: false,
        };

        if (targetPin && deckId) {
            try {
                const payload = {
                    user_uuid: seatPlayer.user_uuid,
                    name: seatPlayer.username,
                    deck_id: seatPlayer.deck_id,
                    color: seatPlayer.color,
                    anonymous: seatPlayer.anonymous,
                };

                const result = existingPlayer?.id
                    ? await player.updatePlayer(targetPin, existingPlayer.id, payload)
                    : await player.addPlayer(targetPin, payload);

                if (result.error) {
                    throw new Error(result.error);
                }

                if (result.data) {
                    seatPlayer = {
                        ...seatPlayer,
                        id: result.data.id ?? seatPlayer.id,
                        deck_id: result.data.deck_id ?? seatPlayer.deck_id,
                        deck: result.data.deck ?? seatPlayer.deck,
                        color: result.data.color ?? seatPlayer.color,
                    };
                }
                setSubmitError(null);
            } catch (err) {
                console.warn('Unable to save seat to backend:', err);
                setSubmitError(err.message || t('create.optionsError'));
                return;
            }
        }

        setPlayers((prev) => {
            const withoutExisting = prev.filter((p) => p.user_uuid !== playerUuid);
            const next = [seatPlayer, ...withoutExisting];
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

    const startGame = () => {
        if (!hasRealPlayer) {
            Alert.alert(t('create.realPlayerRequiredTitle'), t('create.realPlayerRequiredBody'));
            return;
        }
        const destinationId = normalizedPin || gameId;
        if (!destinationId) {
            setSubmitError(t('create.optionsError'));
            return;
        }

        setPlayersList(players);
        router.push(`/game/${String(destinationId).replace(/\s+/g, '')}`);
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
                setPlayers(mapPlayersFromApi(playersData));
            }
        } catch (err) {
            console.warn('Unexpected refresh error:', err);
        } finally {
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        if (!normalizedPin) {
            return;
        }
        let isCancelled = false;
        const loadPlayers = async () => {
            setIsRefreshing(true);
            try {
                const { data: playersData, error: playersError } = await player.getPlayers(normalizedPin);
                if (!isCancelled && !playersError && Array.isArray(playersData)) {
                    setPlayers(mapPlayersFromApi(playersData));
                }
            } catch (err) {
                if (!isCancelled) {
                    console.warn('Unable to load players for game:', err);
                }
            } finally {
                if (!isCancelled) {
                    setIsRefreshing(false);
                }
            }
        };

        loadPlayers();
        return () => {
            isCancelled = true;
        };
    }, [mapPlayersFromApi, normalizedPin]);

    const handleBack = async () => {
        try {
            if (gameId) {
                await game.deleteGame(gameId);
            }
        } catch (err) {
            console.warn('Failed to delete game on back:', err);
        } finally {
            router.back();
        }
    };

    const hasRealPlayer = players.some((p) => !p.anonymous);
    const playerCountLabel = t('create.playerCount', { count: players.length, max: MAX_PLAYERS });
    const canAddPlayer = players.length < MAX_PLAYERS;
    const canStartGame = players.length >= 2 && players.length <= MAX_PLAYERS && (gameId || normalizedPin);
    const previewSource = getPreviewImage(players.length);

    return (
        <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
            <StatusBar style="light" />
            <AppHeader onBack={handleBack} />

            <Modal visible={showSeatModal} transparent animationType="fade">
            <View style={styles.modalBackdrop}>
                <View style={styles.modalCard}>

                    {/* Scrollable content */}
                    <ScrollView
                        style={{ maxHeight: '87%' }}
                        contentContainerStyle={{ paddingBottom: 20, gap: 12 }}
                        showsVerticalScrollIndicator={false}
                    >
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
                                {/* Colors */}
                                <Text style={styles.modalLabel}>{t('create.selectColor')}</Text>
                                <View style={styles.choicesRow}>
                                    {colorOptions.length ? (
                                        colorOptions.map(renderColorChoice)
                                    ) : (
                                        <Text style={styles.modalHint}>{t('create.noColors')}</Text>
                                    )}
                                </View>

                                {/* Decks */}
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
                    </ScrollView>

                    {/* Fixed bottom button */}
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
                    <Text style={styles.pinValue}>
                        {formattedPin || (isRefreshing || isLoadingOptions ? t('create.loadingOptions') : '— — —')}
                    </Text>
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
                {!hasRealPlayer && players.length > 0 && (
                    <Text style={styles.realPlayerHint}>{t('create.realPlayerHint')}</Text>
                )}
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
        paddingBottom: 0,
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
    realPlayerHint: {
        color: colors.secondaryText,
        textAlign: 'center',
        marginTop: Spacing.sm,
    },
});
