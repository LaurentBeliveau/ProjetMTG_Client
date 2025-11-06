import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import colors from '../../src/theme/colors';
import DeckDropdown from '../../src/components/stats/DeckDropdown';
import DeckStatsBox from '../../src/components/stats/DeckStatsBox';
import UserStatsBox from '../../src/components/stats/UserStatsBox';

import { useApiClient } from '../../src/hook/useApiClient';
import { AppHeader } from '../../src/components/AppHeader';

export default function StatsScreen() {
    const router = useRouter();
    const { deck, userMock } = useApiClient();

    const [user, setUser] = useState(null);
    const [decks, setDecks] = useState([]);
    const [selectedDeck, setSelectedDeck] = useState(null);

    // va falloir changer la récupération du uuid

    useEffect(() => {
        // Mock: load user 1
        const userData = userMock.getUserDetail('1');
        setUser(userData);

        const fetchDecks = async () => {
            const { data } = await deck.getDecks();
            const filtered = data.filter((d) => d.user_uuid === '1');
            setDecks(filtered);
            setSelectedDeck(filtered[0]);
        };
        fetchDecks();
    }, []);

    if (!user || !selectedDeck) return null;

    return (
        <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
            <AppHeader onBack={() => router.back()} />
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerSection}>
                    <Text style={styles.title}>Stats</Text>
                    <Text style={styles.subtitle}>
                        Explore your performance and fine-tune your decks.
                    </Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Joueur</Text>
                    <UserStatsBox
                        username={user.info.username}
                        winRate={user.stats.win_rate}
                        timePerTour={user.stats.time_per_turn}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Decks</Text>
                    <DeckDropdown
                        decks={decks}
                        selectedDeck={selectedDeck}
                        onSelect={setSelectedDeck}
                    />

                    <DeckStatsBox deck={selectedDeck} />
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
        gap: 12,
        alignItems: 'center',
    },
    title: {
        color: colors.accent,
        fontSize: 32,
        fontWeight: '700',
        letterSpacing: 1,
        textTransform: 'uppercase',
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
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    }
});
