import React, { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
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
import Dialog from "../../src/components/DialogPopUp";

export default function DeckScreen() {
    const router = useRouter();
    const { deck, color, archidekt } = useApiClient();
    const { t } = useTranslation();

    const [allDecks, setAllDecks] = useState([]);
    const [decks, setDecks] = useState([]);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [newPrice, setNewPrice] = useState('');
    const [newSalt, setNewSalt] = useState('');

    const [availableColors, setAvailableColors] = useState([]);
    const [selectedColorIds, setSelectedColorIds] = useState([]);
    const [showImportModal, setShowImportModal] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [usernameValue, setUsernameValue] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        const fetchDecksAndColors = async () => {
            try {
                setIsLoading(true);
                const { data, error } = await deck.getDecks();
                if (!error && data) {
                    const decksList = Array.isArray(data) ? data : [];
                    setAllDecks(decksList);
                    setDecks(decksList);
                }

                const { data: colorsData, error: colorsError } = await color.getColors();
                if (colorsError) {
                    console.error('Erreur lors du fetch des couleurs:', colorsError);
                } else if (colorsData) {
                    setAvailableColors(colorsData);
                }
            } catch (err) {
                console.error('Erreur lors du fetch initial:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDecksAndColors();
    }, []);

    // Recherche de deck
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
        setSelectedColorIds(prev =>
            prev.includes(colorId)
                ? prev.filter((id) => id !== colorId)
                : [...prev, colorId]
        );
    };

    // Création d'un deck
    const handleCreateDeck = async () => {
        if (!newName.trim()) {
            setErrorMessage(t('decks.name'));
            return;
        }

        const priceNumber = parseFloat(newPrice);
        const saltNumber = parseInt(newSalt, 10);

        if (isNaN(priceNumber) || priceNumber < 0) {
            setErrorMessage(t('decks.price'));
            return;
        }

        if (isNaN(saltNumber) || saltNumber < 0) {
            setErrorMessage(t('decks.saltError'));
            return;
        }

        if (selectedColorIds.length === 0) {
            setErrorMessage(t('decks.colorError'));
            return;
        }

        setIsCreating(true);

        const payload = {
            name: newName,
            price: priceNumber,
            salt: saltNumber,
            colors: selectedColorIds,
        };

        const { data, error } = await deck.createDeck(payload);

        setIsCreating(false);

        if (error) {
            setErrorMessage(t('decks.error'));
            return;
        }

        if (data) {
            setAllDecks(prev => Array.isArray(prev) ? [...prev, data] : [data]);
            setDecks(prev => Array.isArray(prev) ? [...prev, data] : [data]);

            setNewName('');
            setNewPrice('');
            setNewSalt('');
            setSelectedColorIds([]);
        }
    };

    const handleImportDeck = async () => {
        setErrorMessage('');
        setSuccessMessage('');

        if (!usernameValue.trim()) {
            setErrorMessage(t('decks.usernameRequired'));
            return;
        }

        setIsImporting(true);
        try {
            const { data, error } = await archidekt.getUserDecks({
                username: usernameValue,
            });

            if (error || !data.success) {
                setErrorMessage(data?.message || t('decks.userNotFound'));
            } else {
                const { data: decksData, error: fetchError } = await deck.getDecks();
                if (!fetchError && decksData) {
                    const decksList = Array.isArray(decksData) ? decksData : [];
                    setAllDecks(decksList);
                    setDecks(decksList);
                    setSuccessMessage(t('decks.success'));
                    setUsernameValue('');
                } else {
                    setErrorMessage(t('decks.failed'));
                }
            }
        } catch (err) {
            setErrorMessage(`Erreur : ${err.message}`);
        } finally {
            setIsImporting(false);
        }
    };

    const handleDeleteDeck = (deckId) => {
        const deckToDelete = allDecks.find((d) => d.id === deckId);
        const deckName = deckToDelete?.info?.name || 'Deck';

        Alert.alert(
            t('decks.deleteConfirmTitle'),
            t('decks.deleteConfirmMessage', { name: deckName }),
            [
                {
                    text: t('decks.cancel'),
                    style: 'cancel',
                },
                {
                    text: t('decks.delete'),
                    style: 'destructive',
                    onPress: async () => {
                        const { error } = await deck.deleteDeck(deckId);

                        if (error) {
                            console.error('Erreur lors de la suppression du deck:', error);
                            Alert.alert(t('decks.info'), t('decks.errorDelete'));
                            return;
                        }

                        setAllDecks((prev) => Array.isArray(prev) ? prev.filter((d) => d.id !== deckId) : []);
                        setDecks((prev) => Array.isArray(prev) ? prev.filter((d) => d.id !== deckId) : []);
                    },
                },
            ]
        );
    };

    const handleDeleteAllDecks = () => {
        if (allDecks.length === 0) {
            Alert.alert(t('decks.info'), t('decks.deleteAllNoDecks'));
            return;
        }

        Alert.alert(
            t('decks.deleteAllConfirmTitle'),
            t('decks.deleteAllConfirmMessage', { count: allDecks.length }),
            [
                {
                    text: t('decks.cancel'),
                    style: 'cancel',
                },
                {
                    text: t('decks.deleteAllButton'),
                    style: 'destructive',
                    onPress: async () => {
                        for (const d of allDecks) {
                            const { error } = await deck.deleteDeck(d.id);
                            if (error) {
                                console.error(`Erreur lors de la suppression du deck ${d.id}:`, error);
                            }
                        }

                        setAllDecks([]);
                        setDecks([]);
                    },
                },
            ]
        );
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
                {/* Header */}
                <View style={styles.headerSection}>
                    <Text style={styles.title}>{t('decks.title')}</Text>
                    <Text style={styles.subtitle}>{t('decks.subtitle')}</Text>
                    <View style={styles.accentLine} />
                </View>

                {/* Search */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('decks.searchSection')}</Text>
                    <TextInput
                        placeholder={t('decks.searchPlaceholder')}
                        value={search}
                        onChangeText={handleSearch}
                        style={styles.searchInput}
                    />
                </View>

                {/* Manage Deck */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('decks.manage')}</Text>
                    {errorMessage ? (
                        <Text style={{ color: "#ff6b6b", fontWeight: "600", marginBottom: 8 }}>
                            {errorMessage}
                        </Text>
                    ) : null}


                    <View style={{ gap: Spacing.sm }}>
                        <TextInput
                            placeholder={t('decks.newName')}
                            value={newName}
                            onChangeText={setNewName}
                        />

                        <TextInput
                            placeholder={t('decks.newPrice')}
                            value={newPrice}
                            onChangeText={setNewPrice}
                            keyboardType="numeric"
                        />

                        <TextInput
                            placeholder={t('decks.newSalt')}
                            value={newSalt}
                            onChangeText={setNewSalt}
                            keyboardType="numeric"
                        />
                    </View>

                    {/* Color selection */}
                    <View style={styles.colorsSelectorContainer}>
                        <Text style={styles.colorsLabel}>{t('decks.color')}</Text>
                        <View style={styles.colorsRow}>
                            {availableColors.map(c => {
                                const isSelected = selectedColorIds.includes(c.id);
                                return (
                                    <TouchableOpacity
                                        key={c.id}
                                        onPress={() => toggleColorSelection(c.id)}
                                        style={[
                                            styles.colorDot,
                                            { backgroundColor: c.hexadecimal || colors.accent },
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
                            onPress={() => setShowImportModal(true)}
                            variant="primary"
                            size="medium"
                            style={styles.actionButton}
                            textStyle={{ color: '#000' }}
                        />
                    </View>
                    <Button
                        title={t('decks.deleteAll')}
                        onPress={handleDeleteAllDecks}
                        variant="primary"
                        size="medium"
                        style={styles.actionButton}
                    />
                </View>

                {/* Deck List */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{t('decks.list')}</Text>

                    {isLoading ? (
                        <View style={styles.loaderContainer}>
                            <ActivityIndicator color={colors.accent} size="large" />
                        </View>
                    ) : !Array.isArray(decks) || decks.length === 0 ? (
                        <Text style={styles.emptyState}>{t('decks.empty')}</Text>
                    ) : (
                        <View style={styles.decksList}>
                            {decks.map(d => (
                                <View
                                    key={d.id}
                                    style={styles.deckCard}
                                >
                                    <View style={styles.deckHeader}>
                                        <Text style={styles.deckName}>{d.info.name}</Text>
                                        <View style={styles.deckHeaderActions}>
                                            <View style={styles.deckPrice}>
                                                <Text style={styles.deckPriceText}>{d.info.price}$</Text>
                                            </View>
                                            <TouchableOpacity
                                                style={styles.deleteButton}
                                                onPress={() => handleDeleteDeck(d.id)}
                                                activeOpacity={0.7}
                                            >
                                                <Text style={styles.deleteButtonText}>✕</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    <View style={styles.deckInfo}>
                                        <View style={styles.deckInfoItem}>
                                            <Text style={styles.deckLabel}>{t('decks.color')}</Text>
                                            <View style={styles.colorsRow}>
                                                {d.info.colors.map((c, idx) => (
                                                    <View key={idx} style={[styles.colorDotSmall, { backgroundColor: c.hex || colors.accent }]} />
                                                ))}
                                            </View>
                                        </View>
                                        <View style={styles.deckInfoItem}>
                                            <Text style={styles.deckLabel}>{t('decks.salt')}</Text>
                                            <Text style={styles.deckValue}>{d.info.salt}</Text>
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Import Modal */}
            <Dialog
                visible={showImportModal}
                onClose={() => {
                    if (!isImporting) {
                        setShowImportModal(false);
                        setErrorMessage('');
                        setSuccessMessage('');
                        setUsernameValue('');
                    }
                }}
                title={t('decks.import')}
                actions={[
                    {
                        label: t('decks.cancel'),
                        variant: "ghost",
                        disabled: isImporting,
                        onPress: () => {
                            setShowImportModal(false);
                            setErrorMessage('');
                            setSuccessMessage('');
                            setUsernameValue('');
                        },
                    },
                    {
                        label: isImporting ? t('decks.waiting') : t('decks.finish'),
                        variant: "primary",
                        disabled: isImporting,
                        preventAutoClose: true,
                        onPress: handleImportDeck,
                    },
                ]}
            >
                <TextInput
                    label={t('decks.username')}
                    placeholder={t('decks.inputUsername')}
                    value={usernameValue}
                    editable={!isImporting}
                    onChangeText={(text) => {
                        setUsernameValue(text);
                        if (text.trim() !== '') setErrorMessage('');
                    }}
                />

                {isImporting ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                        <ActivityIndicator size="small" color="#2d7eff" />
                        <Text style={{ color: "#fff", marginLeft: 10 }}>{t('decks.waiting')}</Text>
                    </View>
                ) : errorMessage ? (
                    <Text style={{ color: "#ff6b6b", marginBottom: 10, fontWeight: '600' }}>{errorMessage}</Text>
                ) : successMessage ? (
                    <Text style={{ color: "#51cf66", marginBottom: 10, fontWeight: '600' }}>{successMessage}</Text>
                ) : null}
            </Dialog>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1 },
    content: { flexGrow: 1, width: '100%', maxWidth: 380, alignSelf: 'center', paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xxxl, paddingTop: Spacing.xl, gap: Spacing.xl, alignItems: 'center' },
    headerSection: { alignItems: 'center', gap: Spacing.sm },
    title: { color: colors.accent, fontSize: Typography.h2.fontSize + 2, fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase', textAlign: 'center' },
    subtitle: { color: colors.secondaryText, fontSize: Typography.body.fontSize, textAlign: 'center', maxWidth: 320 },
    accentLine: { width: 120, height: 2, backgroundColor: colors.accent, opacity: 0.6, borderRadius: 1 },
    card: { width: '100%', backgroundColor: colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: colors.accent, padding: Spacing.lg, gap: Spacing.lg, shadowColor: colors.shadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 2 },
    cardTitle: { color: colors.secondaryText, fontSize: Typography.label.fontSize, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase' },
    searchInput: { fontSize: Typography.bodyLarge.fontSize },
    actionsRow: { flexDirection: 'row', gap: Spacing.md },
    actionButton: { flex: 1 },
    loaderContainer: { paddingVertical: Spacing.xxl, alignItems: 'center', justifyContent: 'center' },
    emptyState: { color: colors.secondaryText, fontSize: Typography.body.fontSize, textAlign: 'center', fontStyle: 'italic', paddingVertical: Spacing.lg },
    decksList: { gap: Spacing.md },
    deckCard: { backgroundColor: colors.surfaceHover, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: colors.accent, padding: Spacing.lg, gap: Spacing.md },
    deckCardPressed: { backgroundColor: colors.surface, opacity: 0.8 },
    deckHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    deckHeaderActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    deckName: { color: colors.text, fontSize: Typography.h3.fontSize, fontWeight: '700', flex: 1 },
    deckPrice: { backgroundColor: colors.accent, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
    deckPriceText: { color: colors.background, fontSize: Typography.label.fontSize, fontWeight: '700' },
    deleteButton: { backgroundColor: colors.error || '#ef4444', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    deleteButtonText: { color: '#fff', fontSize: 14, fontWeight: '700' },
    deckInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: `${colors.accent}33` },
    deckInfoItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    deckLabel: { color: colors.secondaryText, fontSize: Typography.caption.fontSize, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
    deckValue: { color: colors.text, fontSize: Typography.body.fontSize, fontWeight: '600' },
    colorsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
    colorsSelectorContainer: { gap: Spacing.xs, marginTop: Spacing.sm },
    colorsLabel: { color: colors.secondaryText, fontSize: Typography.caption.fontSize, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
    colorDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.background, shadowColor: colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 2, elevation: 2 },
    colorDotSelected: { borderColor: '#ffffff', borderWidth: 3 },
    colorDotSmall: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: colors.background },
});