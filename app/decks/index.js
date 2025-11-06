
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApiClient } from '../../src/hook/useApiClient';
import colors from '../../src/theme/colors';
import { AppHeader } from '../../src/components/AppHeader';
import ActionButton from '../../src/components/ActionButton';
import { useTranslation } from '../../src/i18n/I18nProvider';

export default function DeckScreen() {
    const router = useRouter();
    const { deck } = useApiClient();
    const { t } = useTranslation();

    const [allDecks, setAllDecks] = useState([]);
    const [decks, setDecks] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        (async () => {
            const { data } = await deck.getDecks();
            if (data) {
                setAllDecks(data);
                setDecks(data);
            }
        })();
    });

    const handleSearch = () => {
        if (search.trim() === '') {
            setDecks(allDecks);
        } else {
            const filtered = allDecks.filter(d =>
                d.info.name.toLowerCase().includes(search.toLowerCase())
            );
            setDecks(filtered);
        }
    };

    const handleCreateDeck = async () => {
        const { data } = await deck.createDeck({
            name: t('decks.newDeckName'),
            price: 99.99,
            salt: 2,
            colors_id: [1, 2],
        });
        if (data) {
            setAllDecks(prev => [...prev, data]);
            setDecks(prev => [...prev, data]);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
            <AppHeader onBack={() => router.back()} />
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerSection}>
                    <Text style={styles.title}>{t('decks.title')}</Text>
                    <Text style={styles.subtitle}>
                        {t('decks.subtitle') || 'Create, manage, and refine your decks.'}
                    </Text>
                </View>

                {/* Barre de recherche */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('decks.searchSection')}</Text>
                    <View style={styles.searchRow}>
                        <TextInput
                            style={styles.searchInput}
                            placeholder={t('decks.searchPlaceholder')}
                            placeholderTextColor={colors.secondaryText}
                            value={search}
                            onChangeText={setSearch}
                        />
                        <ActionButton
                            label={t('decks.searchBtn')}
                            onPress={handleSearch}
                            style={styles.searchButton}
                        />
                    </View>
                </View>

                {/* Boutons d’action */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('decks.manage')}</Text>
                    <View style={styles.actions}>
                        <ActionButton
                            label={t('decks.addDeck')}
                            onPress={handleCreateDeck}
                            style={styles.actionButton}
                        />
                        <ActionButton
                            label={t('decks.importDeck')}
                            onPress={() => console.log('Import deck')}
                            style={styles.actionButton}
                        />
                    </View>
                </View>

                {/* Liste des decks */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('decks.list')}</Text>
                    {decks.length === 0 ? (
                        <Text style={styles.empty}>{t('decks.empty')}</Text>
                    ) : (
                        decks.map(d => (
                            <View key={d.id} style={styles.card}>
                                <View style={styles.row}>
                                    <Text style={styles.label}>{t('decks.name')} :</Text>
                                    <Text style={styles.value}>{d.info.name}</Text>
                                    <View style={{ flex: 1 }} />
                                    <Text style={styles.label}>{t('decks.price')} :</Text>
                                    <Text style={styles.value}>{d.info.price}$</Text>
                                </View>
                                <View style={styles.row}>
                                    <Text style={styles.label}>{t('decks.color')} :</Text>
                                    {d.info.colors.map((c, idx) => (
                                        <Text key={idx} style={styles.value}>{c.name}</Text>
                                    ))}
                                    <View style={{ flex: 1 }} />
                                    <Text style={styles.label}>{t('decks.salt')} :</Text>
                                    <Text style={styles.value}>{d.info.salt}</Text>
                                </View>
                            </View>
                        ))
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
    content: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 460,
        alignSelf: 'center',
        paddingHorizontal: 24,
        paddingBottom: 48,
        paddingTop: 32,
        gap: 32,
    },
    headerSection: {
        alignItems: 'center',
        gap: 12,
    },
    title: {
        color: colors.accent,
        fontSize: 32,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    subtitle: {
        color: colors.secondaryText,
        fontSize: 14,
        textAlign: 'center',
    },
    section: {
        gap: 16,
    },
    sectionTitle: {
        color: colors.text,
        fontSize: 16,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    searchInput: {
        flex: 1,
        height: 45,
        backgroundColor: colors.surface,
        color: colors.text,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    searchButton: {
        height: 45,
        width: 100,
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        height: 45,
    },
    card: {
        backgroundColor: colors.surface,
        padding: 16,
        borderRadius: 12,
        gap: 6,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    label: {
        color: colors.secondaryText,
        fontWeight: '600',
        marginRight: 4,
    },
    value: {
        color: colors.text,
        fontWeight: '500',
    },
    empty: {
        color: colors.secondaryText,
        textAlign: 'center',
        fontStyle: 'italic',
    },
});
