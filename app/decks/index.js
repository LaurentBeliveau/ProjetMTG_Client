import React, { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    Pressable,
    ActivityIndicator,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApiClient } from '../../src/hook/useApiClient';
import { AppHeader } from '../../src/components/AppHeader';
import { Button } from '../../src/components/ui/button';
import { TextInput } from '../../src/components/ui/text-input';
import { useTranslation } from '../../src/i18n/I18nProvider';
import { Spacing, Typography, BorderRadius } from '../../src/theme/design-tokens';
import colors from '../../src/theme/colors';

export default function DeckScreen() {
    const router = useRouter();

    // 🔹 On récupère aussi l’API color pour /colors
    const { deck, color } = useApiClient();
    const { t } = useTranslation();

    const [allDecks, setAllDecks] = useState([]);
    const [decks, setDecks] = useState([]);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [newPrice, setNewPrice] = useState('');
    const [newSalt, setNewSalt] = useState('');

    // 🔹 Couleurs disponibles depuis la BD + couleurs sélectionnées
    const [availableColors, setAvailableColors] = useState([]);
    const [selectedColorIds, setSelectedColorIds] = useState([]);

    useEffect(() => {
        const fetchDecksAndColors = async () => {
            try {
                setIsLoading(true);

                // 1) Decks
                const { data, error } = await deck.getDecks();
                if (!error && data) {
                    setAllDecks(data);
                    setDecks(data);
                    console.log(
                        "%c📦 Réponse brute /decks :",
                        "color: #4ade80; font-weight: bold;"
                    );
                    console.log(JSON.stringify(data, null, 2));
                }



                // 2) Couleurs
                const { data: colorsData, error: colorsError } =
                    await color.getColors();

                if (colorsError) {
                    console.error('Erreur lors du fetch des couleurs:', colorsError);
                } else if (colorsData) {
                    setAvailableColors(colorsData);
                    // Optionnel : présélectionner certaines couleurs ici
                    // setSelectedColorIds(colorsData.map(c => c.id));
                }
            } catch (err) {
                console.error('Erreur lors du fetch initial:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDecksAndColors();
    }, []);

    const handleSearch = (searchText) => {
        setSearch(searchText);
        if (searchText.trim() === '') {
            setDecks(allDecks);
        } else {
            const filtered = allDecks.filter((d) =>
                d.info.name.toLowerCase().includes(searchText.toLowerCase())
            );
            setDecks(filtered);
        }
    };

    const toggleColorSelection = (colorId) => {
        setSelectedColorIds((prev) =>
            prev.includes(colorId)
                ? prev.filter((id) => id !== colorId)
                : [...prev, colorId]
        );
    };

    const handleCreateDeck = async () => {
        if (!newName.trim()) {
            console.warn('Le nom du deck est obligatoire');
            return;
        }

        const priceNumber = parseFloat(newPrice);
        const saltNumber = parseInt(newSalt, 10);

        if (isNaN(priceNumber) || priceNumber < 0) {
            console.warn('Le prix doit être un nombre positif');
            return;
        }

        if (isNaN(saltNumber) || saltNumber < 0) {
            console.warn('Le salt doit être un entier positif');
            return;
        }

        if (selectedColorIds.length === 0) {
            console.warn('Sélectionne au moins une couleur pour le deck');
            return;
        }

        setIsCreating(true);

        const payload = {
            name: newName,
            price: priceNumber,
            salt: saltNumber,
            colors_id: selectedColorIds, // 👈 maintenant basé sur la sélection
        };

        const { data, error } = await deck.createDeck(payload);

        console.log(
            "%c🆕 Deck créé (réponse API) :",
            "color: #facc15; font-weight: bold;"
        );
        console.log(JSON.stringify(data, null, 2));

        setIsCreating(false);

        if (error) {
            console.error('Erreur lors de la création du deck :', error);
            return;
        }

        if (data) {
            // L’API renvoie déjà le deck au bon format (avec info/colors)
            setAllDecks((prev) => [...prev, data]);
            setDecks((prev) => [...prev, data]);

            setNewName('');
            setNewPrice('');
            setNewSalt('');
            setSelectedColorIds([]);
        }
    };

    const handleImportDeck = () => {
        console.log('Import deck - À implémenter');
        // TODO: Implémenter l'import de deck
    };

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={['left', 'right', 'bottom']}
        >
            <AppHeader onBack={() => router.back()} />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Header Section */}
                <View style={styles.headerSection}>
                    <Text style={styles.title}>{t('decks.title')}</Text>
                    <Text style={styles.subtitle}>{t('decks.subtitle')}</Text>
                    <View style={styles.accentLine} />
                </View>

                {/* Search Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('decks.searchSection')}</Text>
                    <TextInput
                        placeholder={t('decks.searchPlaceholder')}
                        value={search}
                        onChangeText={handleSearch}
                        style={styles.searchInput}
                    />
                </View>

                {/* Actions Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('decks.manage')}</Text>

                    {/* Formulaire de création de deck */}
                    <View style={{ gap: Spacing.sm }}>
                        <TextInput
                            placeholder={t('decks.newName') ?? 'Nom du deck'}
                            value={newName}
                            onChangeText={setNewName}
                        />

                        <TextInput
                            placeholder={t('decks.newPrice') ?? 'Prix'}
                            value={newPrice}
                            onChangeText={setNewPrice}
                            keyboardType="numeric"
                        />

                        <TextInput
                            placeholder={t('decks.newSalt') ?? 'Salt'}
                            value={newSalt}
                            onChangeText={setNewSalt}
                            keyboardType="numeric"
                        />
                    </View>

                    {/* Pastilles de couleurs provenant de la BD */}
                    <View style={styles.colorsSelectorContainer}>
                        <Text style={styles.colorsLabel}>
                            {t('decks.color') ?? 'Couleurs'}
                        </Text>
                        <View style={styles.colorsRow}>
                            {availableColors.map((c) => {
                                const isSelected = selectedColorIds.includes(c.id);
                                return (
                                    <TouchableOpacity
                                        key={c.id}
                                        onPress={() => toggleColorSelection(c.id)}
                                        style={[
                                            styles.colorDot,
                                            {
                                                backgroundColor:
                                                    c.hexadecimal || colors.accent,
                                            },
                                            isSelected && styles.colorDotSelected,
                                        ]}
                                    />
                                );
                            })}
                        </View>
                    </View>

                    <View style={styles.actionsRow}>
                        <Button
                            title={t('decks.addDeck')}
                            onPress={handleCreateDeck}
                            loading={isCreating}
                            variant="primary"
                            size="medium"
                            style={styles.actionButton}
                        />
                        <Button
                            title={t('decks.importDeck')}
                            onPress={handleImportDeck}
                            variant="primary"
                            size="medium"
                            style={styles.actionButton}
                            textStyle={{ color: '#000' }}
                        />
                    </View>
                </View>

                {/* Decks List Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('decks.list')}</Text>

                    {isLoading ? (
                        <View style={styles.loaderContainer}>
                            <ActivityIndicator
                                color={colors.accent}
                                size="large"
                            />
                        </View>
                    ) : decks.length === 0 ? (
                        <Text style={styles.emptyState}>
                            {t('decks.empty')}
                        </Text>
                    ) : (
                        <View style={styles.decksList}>
                            {decks.map((d) => (
                                <Pressable
                                    key={d.id}
                                    style={({ pressed }) => [
                                        styles.deckCard,
                                        pressed && styles.deckCardPressed,
                                    ]}
                                    onPress={() =>
                                        console.log('Deck selected:', d.id)
                                    }
                                >
                                    <View style={styles.deckHeader}>
                                        <Text style={styles.deckName}>
                                            {d.info.name}
                                        </Text>
                                        <View style={styles.deckPrice}>
                                            <Text style={styles.deckPriceText}>
                                                {d.info.price}$
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.deckInfo}>
                                        <View style={styles.deckInfoItem}>
                                            <Text style={styles.deckLabel}>
                                                {t('decks.color')}
                                            </Text>
                                            <View style={styles.colorsRow}>
                                                {d.info.colors.map((c, idx) => (
                                                    <View
                                                        key={idx}
                                                        style={[
                                                            styles.colorDotSmall,
                                                            {
                                                                backgroundColor:
                                                                    c.hex ||
                                                                    colors.accent,
                                                            },
                                                        ]}
                                                    />
                                                ))}
                                            </View>
                                        </View>

                                        <View style={styles.deckInfoItem}>
                                            <Text style={styles.deckLabel}>
                                                {t('decks.salt')}
                                            </Text>
                                            <Text style={styles.deckValue}>
                                                {d.info.salt}
                                            </Text>
                                        </View>
                                    </View>
                                </Pressable>
                            ))}
                        </View>
                    )}
                </View>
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
    cardTitle: {
        color: colors.secondaryText,
        fontSize: Typography.label.fontSize,
        fontWeight: '700',
        letterSpacing: 0.6,
        textTransform: 'uppercase',
    },
    searchInput: {
        fontSize: Typography.bodyLarge.fontSize,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    actionButton: {
        flex: 1,
    },
    loaderContainer: {
        paddingVertical: Spacing.xxl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyState: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        fontStyle: 'italic',
        paddingVertical: Spacing.lg,
    },
    decksList: {
        gap: Spacing.md,
    },
    deckCard: {
        backgroundColor: colors.surfaceHover,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: colors.accent,
        padding: Spacing.lg,
        gap: Spacing.md,
    },
    deckCardPressed: {
        backgroundColor: colors.surface,
        opacity: 0.8,
    },
    deckHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    deckName: {
        color: colors.text,
        fontSize: Typography.h3.fontSize,
        fontWeight: '700',
        flex: 1,
    },
    deckPrice: {
        backgroundColor: colors.accent,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.sm,
    },
    deckPriceText: {
        color: colors.background,
        fontSize: Typography.label.fontSize,
        fontWeight: '700',
    },
    deckInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: Spacing.sm,
        borderTopWidth: 1,
        borderTopColor: `${colors.accent}33`,
    },
    deckInfoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    deckLabel: {
        color: colors.secondaryText,
        fontSize: Typography.caption.fontSize,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
    deckValue: {
        color: colors.text,
        fontSize: Typography.body.fontSize,
        fontWeight: '600',
    },
    colorsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.xs,
    },
    colorsSelectorContainer: {
        gap: Spacing.xs,
        marginTop: Spacing.sm,
    },
    colorsLabel: {
        color: colors.secondaryText,
        fontSize: Typography.caption.fontSize,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
    colorDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: colors.background,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 2,
        elevation: 2,
    },
    colorDotSelected: {
        borderColor: '#ffffff',
        borderWidth: 3,
    },
    colorDotSmall: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: colors.background,
    },
});
