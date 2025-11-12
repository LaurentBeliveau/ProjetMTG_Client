import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import palette from '../../src/theme/colors';

const STRIPE_COUNT = 18;
const STRIPE_GAP = 18;

function getContrastColor(hex) {
    if (typeof hex !== 'string' || !hex.startsWith('#')) {
        return '#FFFFFF';
    }
    const normalized = hex.slice(1);
    const bigint = parseInt(normalized, 16);
    if (Number.isNaN(bigint)) {
        return '#FFFFFF';
    }
    let r;
    let g;
    let b;
    if (normalized.length === 3) {
        r = parseInt(normalized[0] + normalized[0], 16);
        g = parseInt(normalized[1] + normalized[1], 16);
        b = parseInt(normalized[2] + normalized[2], 16);
    } else {
        r = parseInt(normalized.substring(0, 2), 16);
        g = parseInt(normalized.substring(2, 4), 16);
        b = parseInt(normalized.substring(4, 6), 16);
    }
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? '#1E1E1E' : '#FFFFFF';
}

export default function PlayerCard({
    player,
    life,
    color = '#f3f3f3',
    isTurn,
    isSelf = false,
    onIncrement,
    onDecrement,
    isEdge = false,
    isReversed = false,
}) {
    const accentColor = color || '#f3f3f3';
    const contrast = useMemo(() => getContrastColor(accentColor), [accentColor]);
    const stripeIndexes = useMemo(() => Array.from({ length: STRIPE_COUNT }, (_, index) => index), []);

    return (
        <View
            style={[
                styles.card,
                { borderColor: accentColor },
                isTurn && styles.activeTurn,
                isSelf && styles.selfHighlight,
            ]}
        >
            <View style={[styles.colorStrip, { backgroundColor: accentColor }]} />
            {isTurn && (
                <View style={styles.turnOverlay} pointerEvents="none">
                    {stripeIndexes.map((index) => (
                        <View
                            key={index}
                            style={[
                                styles.turnStripe,
                                {
                                    backgroundColor: accentColor,
                                    left: index * STRIPE_GAP,
                                },
                            ]}
                        />
                    ))}
                </View>
            )}
            {isSelf && (
                <View style={[styles.selfBadge, { backgroundColor: accentColor }]}>
                    <Text style={[styles.selfBadgeText, { color: contrast }]}>Vous</Text>
                </View>
            )}
            <View
                style={[
                    styles.content,
                    isEdge && styles.edgeRotation,
                    isReversed && styles.reverseRotation,
                ]}
            >
                <Text style={[styles.playerName, { color: contrast }]} numberOfLines={1}>
                    {player}
                </Text>

                <View style={styles.life}>
                    <TouchableOpacity style={[styles.circleButton, { backgroundColor: accentColor }]} onPress={onIncrement}>
                        <Text style={[styles.buttonText, { color: contrast }]}>+</Text>
                    </TouchableOpacity>

                    <Text style={[styles.lifeValue, { color: contrast }]}>{life}</Text>

                    <TouchableOpacity style={[styles.circleButton, { backgroundColor: accentColor }]} onPress={onDecrement}>
                        <Text style={[styles.buttonText, { color: contrast }]}>-</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        backgroundColor: palette.surface,
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 4 },
        minHeight: 160,
        borderWidth: 3,
        position: 'relative',
        overflow: 'hidden',
    },
    colorStrip: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 8,
    },
    turnOverlay: {
        ...StyleSheet.absoluteFillObject,
        overflow: 'hidden',
    },
    turnStripe: {
        position: 'absolute',
        width: 8,
        height: '220%',
        top: -120,
        borderRadius: 4,
        transform: [{ rotate: '-45deg' }],
    },
    activeTurn: {
        shadowOpacity: 0.35,
        transform: [{ scale: 1.02 }],
    },
    selfHighlight: {
        borderStyle: 'dashed',
    },
    selfBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    selfBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.4,
        textTransform: 'uppercase',
    },
    content: {
        width: '100%',
        gap: 16,
        alignItems: 'center',
    },
    edgeRotation: {
        transform: [{ rotate: '270deg' }],
    },
    reverseRotation: {
        transform: [{ rotate: '180deg' }],
    },
    playerName: {
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: 0.6,
        textAlign: 'center',
        textTransform: 'uppercase',
    },
    life: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
    },
    circleButton: {
        width: 54,
        height: 54,
        borderRadius: 27,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    buttonText: {
        fontSize: 26,
        fontWeight: 'bold',
    },
    lifeValue: {
        fontSize: 28,
        fontWeight: '900',
        minWidth: 48,
        textAlign: 'center',
    },
});
