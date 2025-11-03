import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/context/AuthContext";
import colors from "../../src/theme/colors";

export default function LogoutScreen() {
  const router = useRouter();
  const { logout } = useAuth();

  useEffect(() => {
    const performLogout = async () => {
      await logout();
    };
    performLogout();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ActivityIndicator
        size="large"
        color={colors.accent}
        style={styles.spinner}
      />
      <Text style={styles.title}>Déconnexion...</Text>
      <Text style={styles.body}>
        Vous allez être redirigé vers la page de connexion.
      </Text>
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
