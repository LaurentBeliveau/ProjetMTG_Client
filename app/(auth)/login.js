import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Button } from "../../src/components/ui/button";
import { PasswordInput, TextInput } from "../../src/components/ui/text-input";
import { useAuth } from "../../src/context/AuthContext";
import { Colors, Spacing, Typography } from "../../src/theme/design-tokens";

export default function LoginScreen() {
    const { login, loginAnonymous } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const validateForm = () => {
        const newErrors = {};
        const regexEmail = /\S+@\S+\.\S+/;

        if (!email) {
            newErrors.email = "L'email est requis";
        } else if (!regexEmail.test(email)) {
            newErrors.email = "L'email est invalide";
        }

        if (!password) {
            newErrors.password = "Le mot de passe est requis";
        } else if (password.length < 6) {
            newErrors.password =
                "Le mot de passe doit contenir au moins 6 caractères";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validateForm()) return;

        setLoading(true);
        const result = await login(email, password);
        setLoading(false);

        if (!result.success) {
            setErrors({ ...errors, password: result.error });
        }
        // Navigation will be handled by the auth context
    };

    const handleAnonymousLogin = async () => {
        setLoading(true);
        await loginAnonymous();
        setLoading(false);
        // Navigation will be handled by the auth context
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Form Section */}
                    <View style={styles.formContainer}>
                        <Text style={styles.formTitle}>Se connecter</Text>

                        <TextInput
                            label="Email"
                            placeholder="Entrez votre email"
                            value={email}
                            onChangeText={(text) => {
                                setEmail(text);
                                if (errors.email)
                                    setErrors({ ...errors, email: undefined });
                            }}
                            error={errors.email}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoComplete="email"
                        />

                        <PasswordInput
                            label="Mot de passe"
                            placeholder="Entrez votre mot de passe"
                            value={password}
                            onChangeText={(text) => {
                                setPassword(text);
                                if (errors.password)
                                    setErrors({
                                        ...errors,
                                        password: undefined,
                                    });
                            }}
                            error={errors.password}
                            autoCapitalize="none"
                            autoComplete="password"
                        />

                        <Button
                            title="Connexion"
                            onPress={handleLogin}
                            loading={loading}
                            fullWidth
                            size="large"
                            style={styles.loginButton}
                        />

                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>OU</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        <Button
                            title="Continuer en tant qu'anonyme"
                            variant="secondary"
                            onPress={handleAnonymousLogin}
                            loading={loading}
                            fullWidth
                            size="large"
                        />

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>
                                Vous n&apos;avez pas de compte?{" "}
                            </Text>
                            <Link href="/(auth)/register" asChild>
                                <TouchableOpacity>
                                    <Text style={styles.footerLink}>
                                        S&apos;inscrire
                                    </Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background.primary,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.xxxl,
    },
    formContainer: {
        flex: 1,
        justifyContent: "center",
    },
    formTitle: {
        fontSize: Typography.h2.fontSize,
        fontWeight: Typography.h2.fontWeight,
        color: Colors.text.primary,
        marginBottom: Spacing.xl,
    },
    loginButton: {
        marginTop: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    divider: {
        flexDirection: "row",
        alignItems: "center",
        marginVertical: Spacing.xl,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.border.default,
    },
    dividerText: {
        color: Colors.text.secondary,
        fontSize: Typography.label.fontSize,
        marginHorizontal: Spacing.lg,
    },
    footer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: Spacing.xl,
    },
    footerText: {
        color: Colors.text.secondary,
        fontSize: Typography.body.fontSize,
    },
    footerLink: {
        color: Colors.primary,
        fontSize: Typography.body.fontSize,
        fontWeight: "600",
    },
});
