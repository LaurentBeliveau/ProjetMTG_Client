import { Link, router } from "expo-router";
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
import { Colors, Spacing, Typography } from "../../src/theme/design-tokens";
import { useAuth } from "../../src/context/AuthContext"
import { useTranslation } from "../../src/i18n/I18nProvider";


export default function RegisterScreen() {
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState(null);
    const { t } = useTranslation();


    const updateField = (field, value) => {
        setFormData({ ...formData, [field]: value });
        if (errors[field]) {
            setErrors({ ...errors, [field]: undefined });
        }
    };

    const validateForm = () => {
        const newErrors = {};
        const regexEmail = /\S+@\S+\.\S+/;

        if (!formData.username) {
            newErrors.username = t("register.usernameRequired");
        } else if (formData.username.length < 3) {
            newErrors.username = t("register.usernameTooShort");
        }

        if (!formData.email) {
            newErrors.email = t("register.emailRequired");
        } else if (!regexEmail.test(formData.email)) {
            newErrors.email = t("register.emailInvalid");
        }

        if (!formData.password) {
            newErrors.password = t("register.passwordRequired");
        } else if (formData.password.length < 6) {
            newErrors.password = t("register.passwordTooShort");
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = t("register.confirmPasswordRequired");
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = t("register.passwordsMismatch");
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        setSubmitError(null);
        if (!validateForm()) return;

        setLoading(true);
        const { success, error } = await register(
            formData.username,
            formData.email,
            formData.password
        );

        setLoading(false);

        if (success) {
            router.push("/(auth)/login");
        } else {
            const message = error || t("register.genericError");
            setSubmitError(message);
            console.error("Erreur d'inscription:", message);
        }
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
                        <Text style={styles.formTitle}>{t("register.title")}</Text>

                        <TextInput
                            label={t("register.usernameLabel")}
                            placeholder={t("register.usernamePlaceholder")}
                            value={formData.username}
                            onChangeText={(text) =>
                                updateField("username", text)
                            }
                            error={errors.username}
                            autoCapitalize="none"
                            autoComplete="username"
                        />

                        <TextInput
                            label={t("register.emailLabel")}
                            placeholder={t("register.emailPlaceholder")}
                            value={formData.email}
                            onChangeText={(text) => updateField("email", text)}
                            error={errors.email}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoComplete="email"
                        />

                        <PasswordInput
                            label={t("register.passwordLabel")}
                            placeholder={t("register.passwordPlaceholder")}
                            value={formData.password}
                            onChangeText={(text) =>
                                updateField("password", text)
                            }
                            error={errors.password}
                            autoCapitalize="none"
                            autoComplete="password-new"
                        />

                        <PasswordInput
                            label={t("register.confirmPasswordLabel")}
                            placeholder={t("register.confirmPasswordPlaceholder")}
                            value={formData.confirmPassword}
                            onChangeText={(text) =>
                                updateField("confirmPassword", text)
                            }
                            error={errors.confirmPassword}
                            autoCapitalize="none"
                            autoComplete="password-new"
                        />

                        <Button
                            title={t("register.submit")}
                            onPress={handleRegister}
                            loading={loading}
                            fullWidth
                            size="large"
                            style={styles.registerButton}
                        />

                        {submitError && (
                            <Text style={styles.submitError}>{submitError}</Text>
                        )}

                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>{t("register.or")}</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        <Button
                            title={t("register.anonymous")}
                            variant="secondary"
                            onPress={() => router.push("/")}
                            fullWidth
                            size="large"
                        />

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>
                                {t("register.alreadyHaveAccount")}
                            </Text>
                            <Link href="/login" asChild>
                                <TouchableOpacity>
                                    <Text style={styles.footerLink}>
                                        {t("register.login")}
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
    registerButton: {
        marginTop: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    submitError: {
        color: Colors.text.error,
        marginTop: Spacing.sm,
        fontSize: Typography.body.fontSize,
        fontWeight: "600",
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
        marginBottom: Spacing.xl,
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
