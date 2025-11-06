/**
 * Design tokens
 */

export const Colors = {
    primary: "#8B0000",
    primaryHover: "#A00000",
    primaryPressed: "#6B0000",

    background: {
        primary: "#0D0D0D",
        secondary: "#1A1A1A",
        card: "#2A2A2A",
        input: "#1F1F1F",
    },

    text: {
        primary: "#FFFFFF",
        secondary: "#CCCCCC",
        disabled: "#666666",
        error: "#FF4444",
    },

    border: {
        default: "#333333",
        focus: "#8B0000",
        error: "#FF4444",
    },

    mtg: {
        white: "#F8F6D8",
        blue: "#0E68AB",
        black: "#150B00",
        red: "#D3202A",
        green: "#00733E",
    },

    gold: "#D4AF37",

    overlay: "rgba(0, 0, 0, 0.8)",
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
};

export const Typography = {
    h1: {
        fontSize: 28,
        fontWeight: "bold",
        lineHeight: 34,
    },
    h2: {
        fontSize: 20,
        fontWeight: "bold",
        lineHeight: 26,
    },
    h3: {
        fontSize: 18,
        fontWeight: "600",
        lineHeight: 24,
    },
    body: {
        fontSize: 14,
        fontWeight: "normal",
        lineHeight: 20,
    },
    bodyLarge: {
        fontSize: 16,
        fontWeight: "normal",
        lineHeight: 22,
    },
    label: {
        fontSize: 12,
        fontWeight: "500",
        lineHeight: 16,
    },
    caption: {
        fontSize: 10,
        fontWeight: "normal",
        lineHeight: 14,
    },
};

export const BorderRadius = {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
};

export const Shadows = {
    small: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 2,
    },
    medium: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 4,
    },
};
