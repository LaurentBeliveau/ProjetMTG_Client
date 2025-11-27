import React from "react";
import {
    Modal,
    View,
    Text,
    Pressable,
    StyleSheet,
    TouchableWithoutFeedback
} from "react-native";
import colors from '../theme/colors';
import { BorderRadius, Spacing } from '../theme/design-tokens';

/**
 * Dialog Pop Up
 *
 * how to use
 * You creat a use state that indicate when open and when close
 * const [foundOpen, setFoundOpen] = useState(false);
 *
 * when you want to open it you press on a button and you set your useState to true
 *
 * the title is the information you want to read and you create actions with the text in it the color variant and
 * onPress you do what you want
 *
 * <Dialog
 *         visible={foundOpen}
 *         onClose={() => setFoundOpen(false)}
 *         title="You found UserTest !"
 *         actions={[
 *           { label: "View stats", variant: "ghost", onPress: () => console.log("stats") },
 *           { label: "Add friend", variant: "primary", onPress: () => console.log("add friend") },
 *           { label: "Import", variant: "primary", onPress: handleImport, preventAutoClose: true },
 *         ]}
 * />
 *
 * @typedef {"primary" | "danger" | "ghost"} DialogActionVariant
 * @typedef {{label: string; onPress?: () => void; variant?: DialogActionVariant; preventAutoClose?: boolean; disabled?: boolean}} DialogAction
 *
 * @param {{
 *  visible: boolean;
 *  title: string;
 *  onClose?: () => void;
 *  actions?: DialogAction[];
 * }} props
 * @returns {React.JSX.Element}
 *
 * @author Maxim Duchesne
 */
export default function Dialog({ visible, title, onClose, actions = [], children }) {
    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.backdrop}>
                    <TouchableWithoutFeedback onPress={() => {}}>
                        <View style={styles.card}>
                            <Pressable hitSlop={10} onPress={onClose} style={styles.close}>
                                <Text style={styles.closeText}>×</Text>
                            </Pressable>

                            <Text style={styles.title}>{title}</Text>

                            {children}

                            <View style={styles.actions}>
                                {actions.map((a, i) => (
                                    <Pressable
                                        key={i}
                                        disabled={a.disabled}
                                        onPress={() => {
                                            a.onPress && a.onPress();
                                            if (!a.preventAutoClose) {
                                                onClose && onClose();
                                            }
                                        }}
                                        style={[
                                            styles.btn,
                                            a.variant === "primary" && styles.btnPrimary,
                                            a.variant === "danger" && styles.btnDanger,
                                            a.variant === "ghost" && styles.btnGhost,
                                            a.disabled && styles.btnDisabled,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.btnText,
                                                (a.variant === "primary" || a.variant === "danger") &&
                                                styles.btnTextPrimary,
                                                a.disabled && styles.btnTextDisabled,
                                            ]}
                                        >
                                            {a.label}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.85)",
        alignItems: "center",
        justifyContent: "center",
        padding: Spacing.lg,
    },
    card: {
        width: "100%",
        maxWidth: 360,
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        borderWidth: 2,
        borderColor: colors.accent,
    },
    close: { position: "absolute", top: 6, right: 10 },
    closeText: { fontSize: 22, color: colors.text },
    title: {
        color: colors.text,
        fontSize: 16,
        fontWeight: '600',
        textAlign: "center",
        marginTop: 6,
        marginBottom: 14,
    },
    actions: { flexDirection: "row", gap: Spacing.sm, justifyContent: "center", flexWrap: "wrap" },
    btn: {
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.sm,
        borderWidth: 1,
        borderColor: colors.accent,
        backgroundColor: colors.surfaceHover,
    },
    btnPrimary: { backgroundColor: colors.accent, borderColor: colors.accent },
    btnDanger: { backgroundColor: "#c41e3a", borderColor: "#c41e3a" },
    btnGhost: { backgroundColor: "transparent", borderColor: colors.accent + '60' },
    btnDisabled: { backgroundColor: colors.box, borderColor: colors.box, opacity: 0.5 },
    btnText: { color: colors.text, fontWeight: "600" },
    btnTextPrimary: { color: colors.background },
    btnTextDisabled: { color: colors.secondaryText },
});
