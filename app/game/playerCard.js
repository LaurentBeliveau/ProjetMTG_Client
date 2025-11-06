import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
//TODO: gerer les couleurs personnalisées des joueurs
export default function PlayerCard({
                                       player,
                                       life,
                                       isTurn,
                                       onIncrement,
                                       onDecrement,
                                       isEdge = false,
                                       isReversed = false,
                                   }) {
    return (
        <View
            style={[
                styles.card,
                isTurn && styles.activeTurn,
            ]}
        >
            <View
                style={[
                    isEdge && styles.edgeRotation,
                    isReversed && styles.reverseRotation,
                ]}
            >
                <Text style={styles.playerName}>{player}</Text>

                <View style={styles.life}>
                    <TouchableOpacity style={styles.circleButton} onPress={onIncrement}>
                        <Text style={styles.buttonText}>+</Text>
                    </TouchableOpacity>

                    <Text style={styles.lifeValue}>{life}</Text>

                    <TouchableOpacity style={styles.circleButton} onPress={onDecrement}>
                        <Text style={styles.buttonText}>-</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        backgroundColor: '#f3f3f3',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        minHeight: 0,
    },
    activeTurn: {
        borderWidth: 6,
        borderColor: '#ff0000',
    },
    edgeRotation: {
        transform: [{ rotate: '270deg' }],
    },
    reverseRotation: {
        transform: [{ rotate: '180deg' }],
    },
    playerName: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
    },
    life: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 15,
    },
    circleButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#6d080c',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
    },
    lifeValue: {
        fontSize: 26,
        fontWeight: 'bold',
    },
});
