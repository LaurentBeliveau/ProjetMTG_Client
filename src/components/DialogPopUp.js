import React from "react";
import {
    Modal,
    View,
    Text,
    Pressable,
    StyleSheet,
    TouchableWithoutFeedback
} from "react-native";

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
 *         ]}
 * />
 *
 * @typedef {"primary" | "danger" | "ghost"} DialogActionVariant
 * @typedef {{label: string; onPress?: () => void; variant?: DialogActionVariant}} DialogAction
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
                                        onPress={() => {
                                            a.onPress && a.onPress();
                                            onClose && onClose();
                                        }}
                                        style={[
                                            styles.btn,
                                            a.variant === "primary" && styles.btnPrimary,
                                            a.variant === "danger" && styles.btnDanger,
                                            a.variant === "ghost" && styles.btnGhost,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.btnText,
                                                (a.variant === "primary" || a.variant === "danger") &&
                                                styles.btnTextPrimary,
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
        backgroundColor: "rgba(0,0,0,0.45)",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
    },
    card: {
        width: "100%",
        maxWidth: 360,
        backgroundColor: "#4b4b4b",
        borderRadius: 12,
        padding: 16,
    },
    close: { position: "absolute", top: 6, right: 10 },
    closeText: { fontSize: 22, color: "#e6e6e6" },
    title: {
        color: "#fff",
        fontSize: 16,
        textAlign: "center",
        marginTop: 6,
        marginBottom: 14,
    },
    actions: { flexDirection: "row", gap: 8, justifyContent: "center", flexWrap: "wrap" },
    btn: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: "#cfcfcf",
        backgroundColor: "#e6e6e6",
    },
    btnPrimary: { backgroundColor: "#2d7eff", borderColor: "#2d7eff" },
    btnDanger: { backgroundColor: "#e03a3a", borderColor: "#e03a3a" },
    btnGhost: { backgroundColor: "transparent" },
    btnText: { color: "#222", fontWeight: "600" },
    btnTextPrimary: { color: "#fff" },
});
