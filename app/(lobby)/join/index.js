import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, PanResponder } from 'react-native';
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

const HUE_GRADIENT_COLORS = ['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000'];
const SLIDER_HANDLE_SIZE = 32;
const FONT_SCALE = 1.12;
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

export default function JoinGameScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { t } = useTranslation();

    const [gameCode, setGameCode] = useState('');
    const [hue, setHue] = useState(0);
    const selectedColor = useMemo(() => hueToHex(hue), [hue]);
    const [selectedDeck, setSelectedDeck] = useState(null);
    const [deckMenuOpen, setDeckMenuOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [sliderWidth, setSliderWidth] = useState(0);
    const decks = [
        { id: 1, name: 'Deck 1' },
        { id: 2, name: 'Deck 2' },
        { id: 3, name: 'Deck 3' },
        { id: 4, name: 'Deck 4' },
    ];

    const handleHueForLocation = useCallback((locationX) => {
        if (!sliderWidth) {
            return;
        }
        const clamped = Math.max(0, Math.min(locationX, sliderWidth));
        const ratio = clamped / sliderWidth;
        setHue(Math.round(ratio * 360));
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

    const handleJoinGame = async () => {
        if (gameCode && selectedColor && selectedDeck) {
            setLoading(true);
            console.log('Join game:', { gameCode, color: selectedColor, deck: selectedDeck });
            // TODO: Implémenter la logique de rejoindre une partie
            setTimeout(() => {
                setLoading(false);
                // router.push(`/game/${gameCode}`);
            }, 1000);
        }
    };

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
                        onChangeText={setGameCode}
                        keyboardType="numeric"
                        maxLength={6}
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
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('join.deckLabel')}</Text>
                    <Pressable
                        style={styles.deckButton}
                        onPress={() => setDeckMenuOpen(!deckMenuOpen)}
                    >
                        <Text style={styles.deckButtonText}>
                            {selectedDeck ? `Deck ${selectedDeck}` : t('join.deckPlaceholder')}
                        </Text>
                        <Text style={styles.deckButtonIcon}>
                            {deckMenuOpen ? '▲' : '▼'}
                        </Text>
                    </Pressable>

                    {deckMenuOpen && (
                        <View style={styles.deckMenu}>
                            {decks.map((deck) => (
                                <Pressable
                                    key={deck.id}
                                    style={[
                                        styles.deckMenuItem,
                                        selectedDeck === deck.id && styles.deckMenuItemSelected
                                    ]}
                                    onPress={() => {
                                        setSelectedDeck(deck.id);
                                        setDeckMenuOpen(false);
                                    }}
                                >
                                    <Text style={[
                                        styles.deckMenuItemText,
                                        selectedDeck === deck.id && styles.deckMenuItemTextSelected
                                    ]}>
                                        {deck.name}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    )}
                </View>
            </ScrollView>

            <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg }]}>
                <Button
                    title={t('join.button')}
                    onPress={handleJoinGame}
                    loading={loading}
                    disabled={!gameCode || !selectedColor || !selectedDeck}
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
    footer: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.lg,
        backgroundColor: palette.background,
        borderTopWidth: 1,
        borderTopColor: palette.accent,
    },
});
