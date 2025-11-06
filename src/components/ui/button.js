import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
} from "react-native";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "../../theme/design-tokens";

export function Button({
    title,
    variant = "primary",
    size = "medium",
    loading = false,
    fullWidth = false,
    disabled,
    style,
    ...props
}) {
    const buttonStyles = [
        styles.base,
        styles[variant],
        styles[`${size}Size`],
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
    ];

    const textStyles = [
        styles.text,
        styles[`${variant}Text`],
        styles[`${size}Text`],
        disabled && styles.disabledText,
    ];

    return (
        <TouchableOpacity
            style={buttonStyles}
            disabled={disabled || loading}
            activeOpacity={0.7}
            {...props}
        >
            {loading ? (
                <ActivityIndicator
                    color={
                        variant === "primary"
                            ? Colors.text.primary
                            : Colors.primary
                    }
                />
            ) : (
                <Text style={textStyles}>{title}</Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    base: {
        alignItems: "center",
        justifyContent: "center",
        borderRadius: BorderRadius.md,
    },
    primary: {
        backgroundColor: Colors.primary,
    },
    secondary: {
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    ghost: {
        backgroundColor: "transparent",
    },
    fullWidth: {
        width: "100%",
    },
    disabled: {
        opacity: 0.5,
    },
    smallSize: {
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.lg,
        minHeight: 36,
    },
    mediumSize: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xl,
        minHeight: 44,
    },
    largeSize: {
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.xxl,
        minHeight: 52,
    },
    text: {
        fontWeight: "bold",
    },
    primaryText: {
        color: Colors.text.primary,
        fontSize: Typography.bodyLarge.fontSize,
    },
    secondaryText: {
        color: Colors.primary,
        fontSize: Typography.bodyLarge.fontSize,
    },
    ghostText: {
        color: Colors.text.secondary,
        fontSize: Typography.body.fontSize,
    },
    smallText: {
        fontSize: Typography.body.fontSize,
    },
    mediumText: {
        fontSize: Typography.bodyLarge.fontSize,
    },
    largeText: {
        fontSize: Typography.h3.fontSize,
    },
    disabledText: {
        color: Colors.text.disabled,
    },
});
