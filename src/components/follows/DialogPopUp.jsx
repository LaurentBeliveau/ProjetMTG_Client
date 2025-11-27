import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../theme/colors';
import { BorderRadius, Spacing } from '../../theme/design-tokens';

export default function DialogPopUp({
                                        visible,
                                        onClose,
                                        title,
                                        actions = [],
                                        children,
                                    }) {
    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>

                    {/* Titre */}
                    <Text style={styles.title}>{title}</Text>

                    {/* Contenu du popup */}
                    {children && (
                        <View style={styles.body}>
                            {children}
                        </View>
                    )}

                    {/* Boutons */}
                    <View style={styles.actions}>
                        {actions.map((action, index) => (
                            <TouchableOpacity
                                key={index}
                                style={[
                                    styles.button,
                                    action.variant === 'primary' && styles.primary,
                                    action.variant === 'danger' && styles.danger,
                                ]}
                                onPress={action.onPress}
                            >
                                <Text style={styles.buttonText}>{action.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.85)',
    },
    container: {
        width: '80%',
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        borderWidth: 2,
        borderColor: colors.accent,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: Spacing.md,
        color: colors.text,
        textAlign: 'center',
    },
    body: {
        marginBottom: Spacing.lg,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: Spacing.md,
    },
    button: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.sm,
    },
    primary: {
        backgroundColor: colors.accent,
    },
    danger: {
        backgroundColor: '#c41e3a',
    },
    buttonText: {
        color: colors.background,
        fontWeight: '600',
    },
});
