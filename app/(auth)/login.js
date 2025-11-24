import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { useTranslation } from "../../src/i18n/I18nProvider";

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
    const { t } = useTranslation();

    const validateForm = () => {
        const newErrors = {};
        const regexEmail = /\S+@\S+\.\S+/;

        if (!email) {
            newErrors.email = t("login.emailRequired");
        } else if (!regexEmail.test(email)) {
            newErrors.email = t("login.emailInvalid");
        }

        if (!password) {
            newErrors.password = t("login.passwordRequired");
        } else if (password.length < 6) {
            newErrors.password = t("login.passwordTooShort");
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
                        <Text style={styles.formTitle}>{t("login.title")}</Text>

                        <TextInput
                            label={t("login.emailLabel")}
                            placeholder={t("login.emailPlaceholder")}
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
                            label={t("login.passwordLabel")}
                            placeholder={t("login.passwordPlaceholder")}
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
                            title={t("login.submit")}
                            onPress={handleLogin}
                            loading={loading}
                            fullWidth
                            size="large"
                            style={styles.loginButton}
                        />

                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>{t("login.or")}</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        <Button
                            title={t("login.anonymous")}
                            variant="secondary"
                            onPress={handleAnonymousLogin}
                            loading={loading}
                            fullWidth
                            size="large"
                        />

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>
                                {t("login.noAccount")}
                            </Text>

                            <Link href="/(auth)/register" asChild>
                                <TouchableOpacity>
                                    <Text style={styles.footerLink}>{t("login.register")}</Text>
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
