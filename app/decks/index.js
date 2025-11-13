import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, ActivityIndicator } from 'react-native';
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
    const { deck } = useApiClient();
    const { t } = useTranslation();

    const [allDecks, setAllDecks] = useState([]);
    const [decks, setDecks] = useState([]);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        const fetchDecks = async () => {
            try {
                setIsLoading(true);
                const { data, error } = await deck.getDecks();
                if (!error && data) {
                    setAllDecks(data);
                    setDecks(data);
                }
            } catch (err) {
                console.error('Erreur lors du fetch des decks:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDecks()
    }, []);




    const handleSearch = (searchText) => {
        setSearch(searchText);
        if (searchText.trim() === '') {
            setDecks(allDecks);
        } else {
            const filtered = allDecks.filter(d =>
                d.info.name.toLowerCase().includes(searchText.toLowerCase())
            );
            setDecks(filtered);
        }
    };

    const handleCreateDeck = async () => {
        setIsCreating(true);
        const { data, error } = await deck.createDeck({
            name: t('decks.newDeckName'),
            price: 99.99,
            salt: 2,
            colors_id: [1, 2],
        });
        setIsCreating(false);

        if (!error && data) {
            setAllDecks(prev => [...prev, data]);
            setDecks(prev => [...prev, data]);
        }
    };

    const handleImportDeck = () => {
        console.log('Import deck - À implémenter');
        // TODO: Implémenter l'import de deck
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
                {/* Header Section */}
                <View style={styles.headerSection}>
                    <Text style={styles.title}>{t('decks.title')}</Text>
                    <Text style={styles.subtitle}>
                        {t('decks.subtitle')}
                    </Text>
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
                            <ActivityIndicator color={colors.accent} size="large" />
                        </View>
                    ) : decks.length === 0 ? (
                        <Text style={styles.emptyState}>{t('decks.empty')}</Text>
                    ) : (
                        <View style={styles.decksList}>
                            {decks.map((d) => (
                                <Pressable
                                    key={d.id}
                                    style={({ pressed }) => [
                                        styles.deckCard,
                                        pressed && styles.deckCardPressed,
                                    ]}
                                    onPress={() => console.log('Deck selected:', d.id)}
                                >
                                    <View style={styles.deckHeader}>
                                        <Text style={styles.deckName}>{d.info.name}</Text>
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
                                                            styles.colorDot,
                                                            { backgroundColor: c.hex || colors.accent },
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
        gap: Spacing.xs,
    },
    colorDot: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.background,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 2,
        elevation: 2,
    },
});