import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/context/AuthContext";
import { useTranslation } from "../../src/i18n/I18nProvider";
import colors from "../../src/theme/colors";

export default function LogoutScreen() {
    const { logout } = useAuth();
    const { t } = useTranslation();

    useEffect(() => {
        const performLogout = async () => {
            await logout();
        };
        performLogout();
    }, [logout]);

    return (
        <SafeAreaView style={styles.container}>
            <ActivityIndicator
                size="large"
                color={colors.accent}
                style={styles.spinner}
            />
            <Text style={styles.title}>{t("logout.title")}</Text>
            <Text style={styles.body}>{t("logout.body")}</Text>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.background,
        padding: 24,
    },
    spinner: {
        marginBottom: 24,
    },
    title: {
        color: colors.text,
        fontSize: 24,
        fontWeight: "700",
        marginBottom: 12,
    },
    body: { color: colors.secondaryText, fontSize: 16, textAlign: "center" },
});
