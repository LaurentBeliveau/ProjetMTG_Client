import React, { useEffect, useState } from "react";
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

    const { deck, user: userApi } = useApiClient();
    const { user } = useAuth();

    const [deckStats, setDeckStats] = useState([]);
    const [selectedStat, setSelectedStat] = useState(null);

    const [userStats, setUserStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user) {
            setIsLoading(false);
            return;
        }

        const fetchData = async () => {
            setIsLoading(true);
            setError(null);

            const { data, error } = await deck.getDecks();

            if (error) {
                console.error("Erreur lors du chargement des decks :", error);
                setError("Impossible de charger les decks");
                setIsLoading(false);
                return;
            } else {
                const transformedData = data.map(d => ({
                    id: d.id,
                    deck_id: d.id,
                    info: {
                        name: d.info?.name ?? "Unknown Deck",
                        price: d.info?.price ?? 0,
                        salt: d.info?.salt ?? 0,
                        colors: d.info?.colors ?? [],
                    },
                    stats: {
                        game_played: d.stats?.game_played ?? 0,
                        win: d.stats?.win ?? 0,
                        lose: d.stats?.lose ?? 0,
                        win_rate: (d.stats?.win_rate ?? 0) / 100,
                        time_per_turn: d.stats?.time_per_turn ?? 0,
                    },
                }));

                console.log(
                    "Decks reçus depuis /decks :",
                    JSON.stringify(transformedData, null, 2)
                );
                console.log(
                    "Nombre de decks côté StatsScreen:",
                    transformedData.length
                );

                if (transformedData.length > 0) {
                    setDeckStats(transformedData);
                    setSelectedStat(transformedData[0]);
                } else {
                    setDeckStats([]);
                    setSelectedStat(null);
                }
            }

            try {
                const { data: userData, error: userError } =
                    await userApi.getUserStats(user.id);

                if (userError) {
                    console.error("Erreur lors du chargement des stats joueur :", userError);
                    setError("Impossible de charger les stats utilisateur");
                    setIsLoading(false);
                    return;
                } else {
                    console.log(
                        "%cStats globales du joueur :",
                        "color: #4ade80; font-weight: bold;"
                    );
                    console.log(JSON.stringify(userData, null, 2));

                    if (userData?.stats) {
                        setUserStats(userData.stats);
                    }
                }

            } catch (e) {
                console.error("Erreur inattendue sur /userstats :", e);
                setError("Une erreur inattendue s'est produite");
            }

            setIsLoading(false);
        };

        fetchData();
    }, [user]);


    if (!user) {
        return (
            <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
                <AppHeader onBack={() => router.back()} />
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>
                        Vous devez être connecté pour voir les stats
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (isLoading) {
        return (
            <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
                <AppHeader onBack={() => router.back()} />
                <View style={styles.centerContainer}>
                    <Text style={styles.loadingText}>
                        Chargement des statistiques...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
                <AppHeader onBack={() => router.back()} />
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!selectedStat || !userStats) {
        return (
            <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
                <AppHeader onBack={() => router.back()} />
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>Aucune donnée disponible</Text>
                </View>
            </SafeAreaView>
        );
    }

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
                        winRate={(userStats?.win_rate ?? 0) / 100}
                        timePerTour={userStats?.avg_turn_duration_seconds ?? 0}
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
    centerContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    loadingText: {
        color: colors.text,
        fontSize: 16,
        textAlign: "center",
    },
    errorText: {
        color: colors.error || "#ef4444",
        fontSize: 16,
        textAlign: "center",
    },
});
