import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import colors from "../../src/theme/colors";
import DeckDropdown from "../../src/components/stats/DeckDropdown";
import DeckStatsBox from "../../src/components/stats/DeckStatsBox";
import UserStatsBox from "../../src/components/stats/UserStatsBox";
import { AppHeader } from "../../src/components/AppHeader";
import { useApiClient } from "../../src/hook/useApiClient";
import { useAuth } from "../../src/context/AuthContext";

export default function StatsScreen() {
    const router = useRouter();
    const { deck } = useApiClient();
    const { user } = useAuth();

    const [deckStats, setDeckStats] = useState([]);
    const [selectedStat, setSelectedStat] = useState(null);
    const lastFetchKey = useRef({ userId: null, deckRef: null });

    useEffect(() => {
        if (!user?.id) return;
        if (
            lastFetchKey.current.userId === user.id &&
            lastFetchKey.current.deckRef === deck
        ) {
            return;
        }

        lastFetchKey.current = { userId: user.id, deckRef: deck };

        const fetchData = async () => {
            const { data, error } = await deck.getDeckStatistics(user.id);

            if (error) {
                console.error("Erreur lors du chargement des stats :", error);
                setDeckStats([]);
                setSelectedStat(null);
                return;
            }

            const source = Array.isArray(data) ? data : [];
            const transformedData = source.map((stat) => ({
                id: stat.id,
                deck_id: stat.deck_id,
                info: {
                    name: stat.deck?.name || 'Unknown Deck',
                    price: stat.deck?.price || 0,
                    salt: stat.deck?.salt || 0,
                    colors: stat.deck?.colors || [],
                },
                stats: {
                    game_played: stat.game_played || 0,
                    win: stat.win || 0,
                    lose: stat.lose || 0,
                    win_rate: (stat.win_rate || 0) / 100,
                    time_per_turn: stat.time_per_turn || 0,
                },
            }));

            console.log('✅ Données transformées:', JSON.stringify(transformedData[0], null, 2));

            if (transformedData.length > 0) {
                setDeckStats(transformedData);
                setSelectedStat(transformedData[0]);
            }
        };

        fetchData();
    }, [deck, user]);

    if (!user || !selectedStat) return null;

    return (
        <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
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
                        username={user.username}
                        winRate={selectedStat.stats?.win_rate ?? 0}
                        timePerTour={selectedStat.stats?.time_per_turn ?? 0}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Decks</Text>
                    <DeckDropdown
                        decks={deckStats}
                        selectedDeck={selectedStat}
                        onSelect={setSelectedStat}
                    />
                    <DeckStatsBox deck={selectedStat} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.background },
    content: {
        flexGrow: 1,
        width: "100%",
        maxWidth: 460,
        alignSelf: "center",
        paddingHorizontal: 24,
        paddingBottom: 48,
        paddingTop: 32,
        gap: 32,
    },
    headerSection: { gap: 12, alignItems: "center" },
    title: {
        color: colors.accent,
        fontSize: 32,
        fontWeight: "700",
        letterSpacing: 1,
        textTransform: "uppercase",
    },
    subtitle: { color: colors.secondaryText, fontSize: 14, textAlign: "center" },
    section: { gap: 16 },
    sectionTitle: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "700",
        letterSpacing: 0.5,
        textTransform: "uppercase",
    },
});
