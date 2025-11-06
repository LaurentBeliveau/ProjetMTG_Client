import { useState } from "react";
import {
    TextInput as RNTextInput,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "../../theme/design-tokens";

export function TextInput({ label, error, icon, rightIcon, style, ...props }) {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View
                style={[
                    styles.inputContainer,
                    isFocused && styles.inputContainerFocused,
                    error && styles.inputContainerError,
                ]}
            >
                {icon && <View style={styles.iconLeft}>{icon}</View>}
                <RNTextInput
                    style={[
                        styles.input,
                        icon && styles.inputWithLeftIcon,
                        style,
                    ]}
                    placeholderTextColor={Colors.text.disabled}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    {...props}
                />
                {rightIcon && <View style={styles.iconRight}>{rightIcon}</View>}
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
}

export function PasswordInput({ ...props }) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <TextInput
            {...props}
            secureTextEntry={!isVisible}
            rightIcon={
                <TouchableOpacity onPress={() => setIsVisible(!isVisible)}>
                    <Text style={styles.togglePassword}>
                        {isVisible ? "Cacher" : "Afficher"}
                    </Text>
                </TouchableOpacity>
            }
        />
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        marginBottom: Spacing.lg,
    },
    label: {
        color: Colors.text.secondary,
        fontSize: Typography.label.fontSize,
        fontWeight: Typography.label.fontWeight,
        marginBottom: Spacing.sm,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.background.input,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border.default,
        paddingHorizontal: Spacing.lg,
        minHeight: 48,
    },
    inputContainerFocused: {
        borderColor: Colors.border.focus,
    },
    inputContainerError: {
        borderColor: Colors.border.error,
    },
    input: {
        flex: 1,
        color: Colors.text.primary,
        fontSize: Typography.bodyLarge.fontSize,
        paddingVertical: Spacing.md,
    },
    inputWithLeftIcon: {
        marginLeft: Spacing.sm,
    },
    iconLeft: {
        marginRight: Spacing.xs,
    },
    iconRight: {
        marginLeft: Spacing.xs,
    },
    errorText: {
        color: Colors.text.error,
        fontSize: Typography.caption.fontSize,
        marginTop: Spacing.xs,
        marginLeft: Spacing.xs,
    },
    togglePassword: {
        color: Colors.primary,
        fontSize: Typography.label.fontSize,
        fontWeight: "600",
    },
});
