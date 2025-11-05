import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../../src/i18n/I18nProvider';
import { Colors, Spacing, Typography, BorderRadius } from '../../../src/theme/design-tokens';
import { TextInput } from '../../../src/components/ui/text-input';
import { Button } from '../../../src/components/ui/button';

export default function JoinGameScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { t } = useTranslation();

    const [gameCode, setGameCode] = useState('');
    const [selectedColor, setSelectedColor] = useState(null);
    const [selectedDeck, setSelectedDeck] = useState(null);
    const [deckMenuOpen, setDeckMenuOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Mock data - à remplacer par les vraies données
    const mtgColors = [
        { id: 'white', name: 'White', color: '#F8F6D8' },
        { id: 'blue', name: 'Blue', color: '#0E68AB' },
        { id: 'black', name: 'Black', color: '#150B00' },
        { id: 'red', name: 'Red', color: '#D3202A' },
        { id: 'green', name: 'Green', color: '#00733E' },
    ];

    const decks = [
        { id: 1, name: 'Deck 1' },
        { id: 2, name: 'Deck 2' },
        { id: 3, name: 'Deck 3' },
        { id: 4, name: 'Deck 4' },
    ];

    const handleJoinGame = async () => {
        if (gameCode && selectedColor && selectedDeck) {
            setLoading(true);
            console.log('Join game:', { gameCode, selectedColor, selectedDeck });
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

            {/* Back button */}
            <Pressable style={styles.backButton} onPress={() => router.back()}>
                <Text style={styles.backButtonText}>{t('join.back')}</Text>
            </Pressable>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                    <View style={styles.formContainer}>
                        {/* Title */}
                        <Text style={styles.formTitle}>{t('join.pageTitle')}</Text>
                        <Text style={styles.subtitle}>{t('join.subtitle')}</Text>

                        <View style={styles.formContent}>
                            {/* Game Code Input */}
                            <View style={styles.inputSection}>
                                <TextInput
                                    label={t('join.codeLabel')}
                                    placeholder={t('join.codePlaceholder')}
                                    value={gameCode}
                                    onChangeText={setGameCode}
                                    keyboardType="numeric"
                                    maxLength={6}
                                    style={styles.codeInput}
                                />
                            </View>

                        {/* Separator */}
                        <View style={styles.separator} />

                        {/* Color Selector */}
                        <View style={styles.section}>
                            <Text style={styles.sectionLabel}>{t('join.colorLabel')}</Text>
                            <View style={styles.colorGrid}>
                                {mtgColors.map((color) => (
                                    <Pressable
                                        key={color.id}
                                        style={[
                                            styles.colorButton,
                                            { backgroundColor: color.color },
                                            selectedColor === color.id && styles.colorButtonSelected
                                        ]}
                                        onPress={() => setSelectedColor(color.id)}
                                    >
                                        {selectedColor === color.id && (
                                            <View style={styles.colorCheckmark}>
                                                <Text style={styles.checkmarkText}>✓</Text>
                                            </View>
                                        )}
                                    </Pressable>
                                ))}
                            </View>
                        </View>

                        {/* Deck Selector */}
                        <View style={styles.section}>
                            <Text style={styles.sectionLabel}>{t('join.deckLabel')}</Text>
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
                        </View>

                    </View>
            </ScrollView>

            {/* Fixed Join Button at bottom */}
            <View style={[styles.fixedButtonContainer, { paddingBottom: insets.bottom + Spacing.xl }]}>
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
        backgroundColor: Colors.background.primary,
    },
    backButton: {
        position: 'absolute',
        top: Spacing.xxxl,
        right: Spacing.md,
        zIndex: 10,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
    },
    backButtonText: {
        color: Colors.primary,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '600',
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xxxl * 3,
        paddingBottom: 100, // Space for fixed button
    },
    formContainer: {
        // Removed centering to place content higher on screen
    },
    formTitle: {
        fontSize: Typography.h2.fontSize,
        fontWeight: Typography.h2.fontWeight,
        color: Colors.text.primary,
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: Typography.body.fontSize,
        color: Colors.text.secondary,
        marginBottom: Spacing.xxl,
        fontStyle: 'italic',
    },
    codeInput: {
        textAlign: 'center',
        fontSize: Typography.h3.fontSize,
        fontWeight: '700',
        letterSpacing: 4,
    },
    section: {
        // Section styling, spacing handled by parent gap
    },
    sectionLabel: {
        color: Colors.text.secondary,
        fontSize: Typography.label.fontSize,
        fontWeight: Typography.label.fontWeight,
        marginBottom: Spacing.md,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    colorGrid: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: Spacing.md,
        flexWrap: 'wrap',
    },
    colorButton: {
        width: 56,
        height: 56,
        borderRadius: 28,
        borderWidth: 3,
        borderColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
    },
    colorButtonSelected: {
        borderColor: Colors.primary,
        borderWidth: 4,
    },
    colorCheckmark: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 28,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    checkmarkText: {
        color: Colors.text.primary,
        fontSize: 28,
        fontWeight: 'bold',
    },
    deckButton: {
        backgroundColor: Colors.background.input,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.xl,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border.default,
    },
    deckButtonText: {
        color: Colors.text.primary,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '500',
    },
    deckButtonIcon: {
        color: Colors.text.secondary,
        fontSize: Typography.bodyLarge.fontSize,
    },
    deckMenu: {
        marginTop: Spacing.sm,
        backgroundColor: Colors.background.input,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border.default,
        overflow: 'hidden',
    },
    deckMenuItem: {
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.xl,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.default,
    },
    deckMenuItemSelected: {
        backgroundColor: Colors.background.card,
    },
    deckMenuItemText: {
        color: Colors.text.secondary,
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: '500',
    },
    deckMenuItemTextSelected: {
        color: Colors.text.primary,
        fontWeight: '600',
    },
    formContent: {
        marginTop: Spacing.xl,
        gap: Spacing.xxl,
    },
    inputSection: {
        // Container for code input
    },
    separator: {
        height: 1,
        backgroundColor: Colors.border.default,
        marginTop: Spacing.xs,
        marginBottom: Spacing.md,
    },
    fixedButtonContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.background.primary,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.md,
        borderTopWidth: 1,
        borderTopColor: Colors.border.default,
    },
});
