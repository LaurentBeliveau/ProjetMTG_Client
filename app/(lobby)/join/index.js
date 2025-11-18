import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    PanResponder,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from '../../../src/i18n/I18nProvider';
import { Spacing, Typography, BorderRadius } from '../../../src/theme/design-tokens';
import { TextInput } from '../../../src/components/ui/text-input';
import { Button } from '../../../src/components/ui/button';
import { AppHeader } from '../../../src/components/AppHeader';
import palette from '../../../src/theme/colors';
import { useApiClient } from '../../../src/hook/useApiClient';
import { useAuth } from '../../../src/context/AuthContext';

const FONT_SCALE = 1.12;
const HUE_GRADIENT_COLORS = ['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000'];
const SLIDER_HANDLE_SIZE = 32;

function hueToHex(hue) {
    const normalizedHue = ((hue % 360) + 360) % 360;
    const segment = normalizedHue / 60;
    const x = 1 - Math.abs((segment % 2) - 1);
    let r = 0;
    let g = 0;
    let b = 0;

    if (segment >= 0 && segment < 1) {
        r = 1;
        g = x;
    } else if (segment >= 1 && segment < 2) {
        r = x;
        g = 1;
    } else if (segment >= 2 && segment < 3) {
        g = 1;
        b = x;
    } else if (segment >= 3 && segment < 4) {
        g = x;
        b = 1;
    } else if (segment >= 4 && segment < 5) {
        r = x;
        b = 1;
    } else {
        r = 1;
        b = x;
    }

    const toHex = (value) => Math.round(value * 255).toString(16).padStart(2, '0').toUpperCase();

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToHue(hex) {
    if (typeof hex !== 'string' || !hex.startsWith('#')) {
        return 0;
    }

    const normalized = hex.slice(1);
    const parseChannel = (value) => parseInt(value.length === 1 ? value + value : value, 16);
    const r = parseChannel(normalized.substring(0, normalized.length === 3 ? 1 : 2));
    const g = parseChannel(normalized.substring(normalized.length === 3 ? 1 : 2, normalized.length === 3 ? 2 : 4));
    const b = parseChannel(normalized.substring(normalized.length === 3 ? 2 : 4, normalized.length === 3 ? 3 : 6));

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    if (delta === 0) {
        return 0;
    }

    let hue;
    if (max === r) {
        hue = ((g - b) / delta) % 6;
    } else if (max === g) {
        hue = (b - r) / delta + 2;
    } else {
        hue = (r - g) / delta + 4;
    }

    hue *= 60;
    if (hue < 0) {
        hue += 360;
    }

    return Math.round(hue);
}

export default function JoinGameScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { t } = useTranslation();
    const { user } = useAuth();
    const { color, deck, player, game } = useApiClient();

    const [gameCode, setGameCode] = useState('');
    const [colors, setColors] = useState([]);
    const [decks, setDecks] = useState([]);
    const [selectedDeckId, setSelectedDeckId] = useState(null);
    const [deckMenuOpen, setDeckMenuOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [errorMessage, setErrorMessage] = useState(null);
    const [sliderWidth, setSliderWidth] = useState(0);
    const [hue, setHue] = useState(0);
    const [selectedColorHex, setSelectedColorHex] = useState(null);
    const [hasInitialColorSet, setHasInitialColorSet] = useState(false);
    const [joinResult, setJoinResult] = useState(null);

    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            setIsFetching(true);
            try {
                const [{ data: colorData, error: colorError }, { data: deckData, error: deckError }] =
                    await Promise.all([color.getColors(), deck.getDecks()]);

                if (!isMounted) {
                    return;
                }

                if (colorError || deckError) {
                    setErrorMessage('Impossible de récupérer les données. Veuillez réessayer.');
                    setColors([]);
                    setDecks([]);
                    return;
                }

                const uniqueColors = [];
                const seenHex = new Set();
                (colorData || []).forEach((c) => {
                    const hex = c.hexadecimal?.toUpperCase?.() || c.hexadecimal;
                    if (!seenHex.has(hex)) {
                        seenHex.add(hex);
                        uniqueColors.push(c);
                    }
                });

                setErrorMessage(null);
                setColors(uniqueColors);
                setDecks(deckData || []);

                if (!hasInitialColorSet && (colorData || []).length) {
                    const firstHex = colorData[0].hexadecimal;
                    setHue(hexToHue(firstHex));
                    setSelectedColorHex(firstHex);
                    setHasInitialColorSet(true);
                }
            } catch (err) {
                if (!isMounted) {
                    return;
                }
                console.warn('Failed to fetch join game data:', err);
                setErrorMessage('Une erreur est survenue. Veuillez réessayer.');
                setColors([]);
                setDecks([]);
            } finally {
                if (isMounted) {
                    setIsFetching(false);
                }
            }
        };

        fetchData();
        return () => {
            isMounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!selectedDeckId && decks.length > 0) {
            setSelectedDeckId(decks[0].id);
        }
    }, [decks, selectedDeckId]);

    const handleGameCodeChange = useCallback((value) => {
        const digitsOnly = value.replace(/\D/g, '').slice(0, 6);
        const grouped = digitsOnly.replace(/(.{3})/g, '$1 ').trim();
        setGameCode(grouped);
    }, []);

    const sanitizedGameCode = useMemo(() => gameCode.replace(/\D/g, ''), [gameCode]);
    const selectedDeck = useMemo(
        () => decks.find((d) => d.id === selectedDeckId) || null,
        [decks, selectedDeckId]
    );
    const selectedColor = useMemo(
        () => selectedColorHex || hueToHex(hue),
        [selectedColorHex, hue]
    );

    const joinDisabled = !sanitizedGameCode || !selectedColor || !selectedDeck || loading || isFetching;

    const handleHueForLocation = useCallback((locationX) => {
        if (!sliderWidth) {
            return;
        }
        const clamped = Math.max(0, Math.min(locationX, sliderWidth));
        const ratio = clamped / sliderWidth;
        const nextHue = Math.round(ratio * 360);
        setHue(nextHue);
        setSelectedColorHex(hueToHex(nextHue));
    }, [sliderWidth]);

    const sliderResponder = useMemo(() => PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => handleHueForLocation(evt.nativeEvent.locationX),
        onPanResponderMove: (evt) => handleHueForLocation(evt.nativeEvent.locationX),
        onPanResponderRelease: (evt) => handleHueForLocation(evt.nativeEvent.locationX),
        onPanResponderTerminationRequest: () => false,
    }), [handleHueForLocation]);

    const handleLeft = sliderWidth
        ? Math.min(
            Math.max((hue / 360) * sliderWidth - SLIDER_HANDLE_SIZE / 2, 0),
            Math.max(sliderWidth - SLIDER_HANDLE_SIZE, 0)
        )
        : 0;

    const handleJoinGame = useCallback(async () => {
        if (joinDisabled) {
            return;
        }
        setLoading(true);

        try {
            const { data: games, error: gamesError } = await game.getGames();
            if (gamesError) {
                Alert.alert(t('join.pageTitle'), 'Impossible de vérifier la partie. Réessayez plus tard.');
                return;
            }

            const gameExists = (games || []).some((g) => String(g.pin) === sanitizedGameCode);
            if (!gameExists) {
                Alert.alert(t('join.pageTitle'), 'Code de partie invalide.');
                return;
            }

            const payload = {
                user_uuid: user?.id ?? `anon-${Date.now()}`,
                name: user?.username ?? 'Invité',
                deck_id: selectedDeck.id,
                color: selectedColor,
                anonymous: !user || user.isAnonymous,
            };

            const { data: joinedPlayer, error: joinError } = await player.addPlayer(sanitizedGameCode, payload);
            if (joinError || !joinedPlayer) {
                Alert.alert(t('join.pageTitle'), 'Impossible de rejoindre la partie pour le moment.');
                return;
            }

            setDeckMenuOpen(false);
            setJoinResult({
                gameId: sanitizedGameCode,
                color: selectedColor,
                deckName: selectedDeck.info?.name || selectedDeck.name,
                playerUuid: joinedPlayer.user_uuid,
            });
            Alert.alert(t('join.successTitle'), t('join.successDetails', { code: gameCode }));
        } catch (err) {
            console.error('Join game failed:', err);
            Alert.alert(t('join.pageTitle'), 'Une erreur inattendue est survenue.');
        } finally {
            setLoading(false);
        }
    }, [joinDisabled, game, router, sanitizedGameCode, selectedDeck, selectedColor, player, t, user]);

    const goToGame = useCallback(() => {
        if (!joinResult) {
            return;
        }
        router.push({
            pathname: '/game/[id]',
            params: { id: joinResult.gameId, joinedPlayerId: joinResult.playerId },
        });
    }, [joinResult, router]);

    const handleSuccessBack = useCallback(async () => {
        try {
            if (joinResult?.gameId) {
                const { data } = await game.getGames();
                const found = data?.find(g =>
                    g.pin == joinResult.gameId || g.id == joinResult.gameId
                );
                if (found) await game.deleteGame(found.id);
            }
        } finally {
            setJoinResult(null);
            router.back();
        }
    }, [joinResult, game, router]);

    if (joinResult) {
        const formattedCode = joinResult.gameId.replace(/(.{3})/g, '$1 ').trim();
        return (
            <View style={[styles.successContainer, { backgroundColor: joinResult.color || palette.background }]}>
                <StatusBar style="light" />
                <AppHeader onBack={handleSuccessBack} />
                <View style={styles.successContent}>
                    <View style={styles.successCard}>
                        <Text style={styles.successTitle}>{t('join.successTitle')}</Text>
                        <Text style={styles.successSubtitle}>{t('join.successDetails', { code: formattedCode })}</Text>

                        <View style={styles.successRow}>
                            <Text style={styles.successLabel}>{t('join.successDeckLabel')}</Text>
                            <Text style={styles.successValue}>{joinResult.deckName}</Text>
                        </View>
                        <View style={styles.successRow}>
                            <Text style={styles.successLabel}>{t('join.successColorLabel')}</Text>
                            <View style={styles.successColorValue}>
                                <View style={[styles.successColorDot, { backgroundColor: joinResult.color }]} />
                                <Text style={styles.successValue}>{joinResult.color}</Text>
                            </View>
                        </View>

                        <View style={styles.successButtons}>
                            <Button
                                title={t('join.viewTable')}
                                fullWidth
                                size="large"
                                onPress={goToGame}
                            />
                            <Button
                                title={t('join.backToJoin')}
                                variant="secondary"
                                fullWidth
                                onPress={handleSuccessBack}
                            />
                        </View>
                    </View>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <AppHeader onBack={() => router.back()} />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerSection}>
                    <Text style={styles.title}>{t('join.pageTitle')}</Text>
                    <Text style={styles.subtitle}>{t('join.subtitle')}</Text>
                    <View style={styles.accentLine} />
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('join.codeLabel')}</Text>
                    <TextInput
                        placeholder={t('join.codePlaceholder')}
                        value={gameCode}
                        onChangeText={handleGameCodeChange}
                        keyboardType="numeric"
                        maxLength={7}
                        style={styles.codeInput}
                    />
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('join.colorLabel')}</Text>
                    <View style={styles.colorSliderWrapper}>
                        <View
                            style={styles.hueSlider}
                            onLayout={({ nativeEvent }) => {
                                const width = nativeEvent.layout.width;
                                if (width !== sliderWidth) {
                                    setSliderWidth(width);
                                }
                            }}
                            {...sliderResponder.panHandlers}
                        >
                            <LinearGradient
                                colors={HUE_GRADIENT_COLORS}
                                start={{ x: 0, y: 0.5 }}
                                end={{ x: 1, y: 0.5 }}
                                style={styles.hueGradient}
                            />
                            <View
                                style={[
                                    styles.hueHandle,
                                    {
                                        left: handleLeft,
                                        backgroundColor: selectedColor,
                                    },
                                ]}
                            />
                        </View>
                        <View style={styles.colorPreview}>
                            <View style={[styles.colorPreviewSwatch, { backgroundColor: selectedColor }]} />
                            <Text style={styles.colorPreviewLabel}>{selectedColor}</Text>
                        </View>
                    </View>
                    {isFetching ? (
                        <ActivityIndicator size="small" color={palette.accent} />
                    ) : colors.length ? (
                        <View style={styles.colorOptions}>
                            {colors.map((colorOption) => {
                                const optionHue = hexToHue(colorOption.hexadecimal);
                                const isSelectedOption =
                                    selectedColor?.toUpperCase() === colorOption.hexadecimal.toUpperCase();
                                return (
                                    <Pressable
                                        key={colorOption.id}
                                        style={[
                                            styles.colorOptionChip,
                                            isSelectedOption && styles.colorOptionChipSelected,
                                        ]}
                                        onPress={() => {
                                            setHue(optionHue);
                                            setSelectedColorHex(colorOption.hexadecimal);
                                        }}
                                    >
                                        <View
                                            style={[styles.colorSwatchChip, { backgroundColor: colorOption.hexadecimal }]}
                                        />
                                        <Text style={styles.colorChipLabel}>{colorOption.name}</Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    ) : (
                        <Text style={styles.emptyMessage}>Aucune couleur disponible.</Text>
                    )}
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('join.deckLabel')}</Text>
                    {isFetching && !decks.length ? (
                        <ActivityIndicator size="small" color={palette.accent} />
                    ) : decks.length ? (
                        <>
                            <Pressable
                                style={styles.deckButton}
                                onPress={() => setDeckMenuOpen((prev) => !prev)}
                            >
                                <Text style={styles.deckButtonText}>
                                    {selectedDeck
                                        ? selectedDeck.info?.name || selectedDeck.name
                                        : t('join.deckPlaceholder')}
                                </Text>
                                <Text style={styles.deckButtonIcon}>
                                    {deckMenuOpen ? '▲' : '▼'}
                                </Text>
                            </Pressable>

                            {deckMenuOpen && (
                                <View style={styles.deckMenu}>
                                    {decks.map((deckOption) => (
                                        <Pressable
                                            key={deckOption.id}
                                            style={[
                                                styles.deckMenuItem,
                                                selectedDeckId === deckOption.id && styles.deckMenuItemSelected,
                                            ]}
                                            onPress={() => {
                                                setSelectedDeckId(deckOption.id);
                                                setDeckMenuOpen(false);
                                            }}
                                        >
                                            <Text
                                                style={[
                                                    styles.deckMenuItemText,
                                                    selectedDeckId === deckOption.id &&
                                                    styles.deckMenuItemTextSelected,
                                                ]}
                                            >
                                                {deckOption.info?.name || deckOption.name}
                                            </Text>
                                        </Pressable>
                                    ))}
                                </View>
                            )}
                        </>
                    ) : (
                        <Text style={styles.emptyMessage}>Aucun deck disponible.</Text>
                    )}
                </View>

                {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
            </ScrollView>

            <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg }]}>
                <Button
                    title={t('join.button')}
                    onPress={handleJoinGame}
                    loading={loading}
                    disabled={joinDisabled}
                    fullWidth
                    size="large"
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.background,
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
        color: palette.accent,
        fontSize: Typography.h1.fontSize,
        fontWeight: '800',
        letterSpacing: 1,
        textTransform: 'uppercase',
        textAlign: 'center',
    },
    subtitle: {
        color: palette.secondaryText,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        maxWidth: 320,
        letterSpacing: 0.2,
    },
    accentLine: {
        width: 120,
        height: 2,
        backgroundColor: palette.accent,
        opacity: 0.6,
        borderRadius: 1,
    },
    card: {
        width: '100%',
        maxWidth: 360,
        backgroundColor: palette.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: palette.accent,
        padding: Spacing.lg,
        gap: Spacing.md,
        shadowColor: palette.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 6,
        elevation: 2,
    },
    cardTitle: {
        color: palette.secondaryText,
        fontSize: Typography.label.fontSize * FONT_SCALE,
        fontWeight: '700',
        letterSpacing: 0.6,
        textTransform: 'uppercase',
    },
    codeInput: {
        textAlign: 'center',
        fontSize: Typography.h2.fontSize * FONT_SCALE,
        fontWeight: '700',
        letterSpacing: 6,
        color: palette.text,
    },
    colorSliderWrapper: {
        backgroundColor: palette.surfaceHover,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: palette.accent,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        gap: Spacing.md,
        alignItems: 'center',
    },
    hueSlider: {
        width: '100%',
        height: SLIDER_HANDLE_SIZE,
        borderRadius: SLIDER_HANDLE_SIZE / 2,
        borderWidth: 1,
        borderColor: palette.accent,
        overflow: 'hidden',
        justifyContent: 'center',
        position: 'relative',
    },
    hueGradient: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: SLIDER_HANDLE_SIZE / 2,
    },
    hueHandle: {
        position: 'absolute',
        width: SLIDER_HANDLE_SIZE,
        height: SLIDER_HANDLE_SIZE,
        borderRadius: SLIDER_HANDLE_SIZE / 2,
        borderWidth: 2,
        borderColor: palette.background,
        shadowColor: palette.shadow,
        shadowOpacity: 0.25,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
    },
    colorPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        justifyContent: 'center',
    },
    colorPreviewSwatch: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: palette.accent,
    },
    colorPreviewLabel: {
        color: palette.text,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '700',
        letterSpacing: 1,
        textAlign: 'center',
        minWidth: 108,
    },
    colorOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
        justifyContent: 'center',
    },
    colorOptionChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: `${palette.accent}66`,
        backgroundColor: palette.surfaceHover,
    },
    colorOptionChipSelected: {
        borderColor: palette.accent,
        backgroundColor: palette.surface,
    },
    colorSwatchChip: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: palette.background,
    },
    colorChipLabel: {
        color: palette.text,
        fontSize: Typography.body.fontSize,
        fontWeight: '600',
    },
    deckButton: {
        backgroundColor: palette.surfaceHover,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: palette.accent,
        gap: Spacing.lg,
    },
    deckButtonText: {
        color: palette.text,
        fontSize: Typography.bodyLarge.fontSize * FONT_SCALE,
        fontWeight: '600',
        flex: 1,
        textAlign: 'left',
    },
    deckButtonIcon: {
        color: palette.accent,
        fontSize: Typography.h3.fontSize,
        textAlign: 'center',
    },
    deckMenu: {
        marginTop: Spacing.md,
        backgroundColor: palette.surfaceHover,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: palette.accent,
        overflow: 'hidden',
    },
    deckMenuItem: {
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.xl,
        borderBottomWidth: 1,
        borderBottomColor: `${palette.accent}33`,
    },
    deckMenuItemSelected: {
        backgroundColor: palette.surface,
    },
    deckMenuItemText: {
        color: palette.text,
        fontSize: Typography.bodyLarge.fontSize,
        textAlign: 'left',
    },
    deckMenuItemTextSelected: {
        fontWeight: '700',
    },
    emptyMessage: {
        color: palette.secondaryText,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
    },
    errorText: {
        color: '#ff6b6b',
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        fontWeight: '600',
    },
    footer: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.lg,
        backgroundColor: palette.background,
        borderTopWidth: 1,
        borderTopColor: palette.accent,
    },
    successContainer: {
        flex: 1,
    },
    successContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: Spacing.xl,
        paddingBottom: Spacing.xxxl,
    },
    successCard: {
        width: '100%',
        maxWidth: 420,
        backgroundColor: 'rgba(12,12,12,0.75)',
        borderRadius: BorderRadius.lg,
        padding: Spacing.xl,
        borderWidth: 1.5,
        borderColor: palette.accent,
        gap: Spacing.md,
    },
    successTitle: {
        color: palette.text,
        fontSize: Typography.h2.fontSize,
        fontWeight: '800',
        letterSpacing: 0.6,
        textAlign: 'center',
    },
    successSubtitle: {
        color: palette.secondaryText,
        fontSize: Typography.bodyLarge.fontSize,
        textAlign: 'center',
    },
    successRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: Spacing.md,
    },
    successLabel: {
        color: palette.secondaryText,
        fontSize: Typography.body.fontSize,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
        flex: 1,
    },
    successValue: {
        color: palette.text,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '700',
        textAlign: 'right',
    },
    successColorValue: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    successColorDot: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: palette.background,
    },
    successButtons: {
        gap: Spacing.sm,
        marginTop: Spacing.md,
    },
});
