import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../theme/colors';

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
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    container: {
        width: '80%',
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 10,
        color: colors.text,
        textAlign: 'center',
    },
    body: {
        marginBottom: 20,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 10,
    },
    button: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
    },
    primary: {
        backgroundColor: colors.accent,
    },
    danger: {
        backgroundColor: colors.danger ?? '#dc2626',
    },
    buttonText: {
        color: 'white',
        fontWeight: '600',
    },
});
