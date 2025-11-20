import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { AppHeader } from "../../src/components/AppHeader";
import colors from "../../src/theme/colors";
import { useApiClient } from "../../src/hook/useApiClient";
import UserStatsBox from "../../src/components/stats/UserStatsBox";
import {translations} from "../../src/i18n/translations";
import {useTranslation} from "../../src/i18n/I18nProvider";

export default function FriendStatsScreen() {
    const router = useRouter();
    const { uuid } = useLocalSearchParams();
    const { user: userApi } = useApiClient();
    const { t } = useTranslation();

    const [userStats, setUserStats] = useState(null);
    const [username, setUsername] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchStats = async () => {
            if (!uuid) {
                setError("Aucun utilisateur fourni");
                setIsLoading(false);
                return;
            }

            setIsLoading(true);

            const { data, error } = await userApi.getFriendStats(uuid);

            if (error) {
                setError("Impossible de charger les statistiques");
            } else {
                setUserStats(data?.stats ?? null);
                setUsername(data?.user.username ?? "Unknown Player");
            }

            setIsLoading(false);
        };

        fetchStats();
    }, [uuid]);

    if (isLoading) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <AppHeader onBack={() => router.back()} />
                <View style={styles.center}>
                    <Text style={styles.loading}>Chargement des stats...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (error || !userStats) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <AppHeader onBack={() => router.back()} />
                <View style={styles.center}>
                    <Text style={styles.error}>{error ?? "Aucune statistique trouvée"}</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <AppHeader onBack={() => router.back()} />
            <View style={styles.content}>
                <Text style={styles.title}>{t('follows.stats')}</Text>
                <UserStatsBox
                    username={username}
                    winRate={(userStats?.win_rate ?? 0) / 100}
                    timePerTour={userStats?.avg_turn_duration_seconds ?? 0}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    loading: { color: colors.text, fontSize: 16 },
    error: { color: colors.error || "#ef4444", fontSize: 16, textAlign: "center" },
    content: { padding: 24, gap: 24 },
    title: {
        color: colors.accent,
        fontSize: 28,
        fontWeight: "700",
        textAlign: "center",
    },
});