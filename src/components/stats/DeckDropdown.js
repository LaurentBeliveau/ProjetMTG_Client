// src/components/stats/DeckDropdown.js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../theme/colors';

export default function DeckDropdown({ decks, selectedDeck, onSelect }) {
    const [open, setOpen] = useState(false);
    const currentLabel = selectedDeck?.info?.name ?? 'Sélectionner un deck';
    const currentColors = selectedDeck?.info?.colors ?? [];

    return (
        <View style={styles.container}>
            <View style={[styles.card, open && styles.cardOpen]}>
                {/* HEADER */}
                <TouchableOpacity
                    style={styles.header}
                    onPress={() => setOpen(prev => !prev)}
                    activeOpacity={0.8}
                >
                    <View style={styles.headerLeft}>
                        <Text style={styles.label}>Deck actuel</Text>
                        <Text style={styles.headerText} numberOfLines={1}>
                            {currentLabel}
                        </Text>

                        <View style={styles.headerColors}>
                            {currentColors.length > 0 ? (
                                currentColors.map((c, idx) => (
                                    <View
                                        key={`${c.hex}-${idx}`}
                                        style={[
                                            styles.colorDot,
                                            { backgroundColor: c.hex || '#999' },
                                        ]}
                                    />
                                ))
                            ) : (
                                <Text style={styles.noColorText}>Aucune couleur</Text>
                            )}
                        </View>
                    </View>

                    <Text style={styles.arrow}>{open ? '▲' : '▼'}</Text>
                </TouchableOpacity>

                {open && (
                    <View style={styles.dropdown}>
                        {decks.map((deck) => {
                            const isSelected = selectedDeck?.id === deck.id;
                            const deckColors = deck.info?.colors ?? [];

                            return (
                                <TouchableOpacity
                                    key={deck.id}
                                    onPress={() => {
                                        onSelect(deck);
                                        setOpen(false);
                                    }}
                                    style={[styles.item, isSelected && styles.itemSelected]}
                                    activeOpacity={0.8}
                                >
                                    <View style={styles.itemRow}>
                                        <Text
                                            style={[
                                                styles.itemText,
                                                isSelected && styles.itemTextSelected,
                                            ]}
                                            numberOfLines={1}
                                        >
                                            {deck.info?.name}
                                        </Text>

                                        <View style={styles.itemColors}>
                                            {deckColors.length > 0 ? (
                                                deckColors.map((c, idx) => (
                                                    <View
                                                        key={`${deck.id}-${c.hex}-${idx}`}
                                                        style={[
                                                            styles.itemColorDot,
                                                            { backgroundColor: c.hex || '#999' },
                                                        ]}
                                                    />
                                                ))
                                            ) : (
                                                <Text style={styles.itemNoColorText}>
                                                    -
                                                </Text>
                                            )}
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.accent,
        overflow: 'hidden',
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 4,
    },
    cardOpen: {
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        gap: 16,
    },
    headerLeft: {
        flex: 1,
        gap: 6,
    },
    label: {
        color: colors.secondaryText,
        fontSize: 12,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
    },
    headerText: {
        color: colors.text,
        fontSize: 18,
        fontWeight: '700',
        maxWidth: 220,
    },
    headerColors: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 2,
    },
    colorDot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 1,
        borderColor: '#00000040',
    },
    noColorText: {
        color: colors.secondaryText,
        fontSize: 11,
        fontStyle: 'italic',
    },
    arrow: {
        color: colors.accent,
        fontSize: 20,
        fontWeight: '700',
    },
    dropdown: {
        backgroundColor: colors.surfaceHover,
        paddingVertical: 8,
        gap: 6,
    },
    item: {
        paddingVertical: 10,
        paddingHorizontal: 16,
    },
    itemSelected: {
        backgroundColor: colors.surface,
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
    },
    itemText: {
        color: colors.text,
        fontSize: 16,
        flexShrink: 1,
    },
    itemTextSelected: {
        fontWeight: '700',
    },
    itemColors: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    itemColorDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#00000040',
    },
    itemNoColorText: {
        color: colors.secondaryText,
        fontSize: 10,
    },
});
