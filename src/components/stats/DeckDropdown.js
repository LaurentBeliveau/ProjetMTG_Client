import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../theme/colors';

export default function DeckDropdown({ decks, selectedDeck, onSelect }) {
    const [open, setOpen] = useState(false);
    const currentLabel = selectedDeck?.info?.name ?? 'Sélectionner un deck';

    return (
        <View style={styles.container}>
            <View style={[styles.card, open && styles.cardOpen]}>
                <TouchableOpacity
                    style={styles.header}
                    onPress={() => setOpen((prev) => !prev)}
                    activeOpacity={0.8}
                >
                    <View>
                        <Text style={styles.label}>Deck actuel</Text>
                        <Text style={styles.headerText} numberOfLines={1}>
                            {currentLabel}
                        </Text>
                    </View>
                    <Text style={styles.arrow}>{open ? '▲' : '▼'}</Text>
                </TouchableOpacity>

                {open && (
                    <View style={styles.dropdown}>
                        {decks.map((deck) => {
                            const isSelected = selectedDeck?.id === deck.id;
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
                                    <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
                                        {deck.info.name}
                                    </Text>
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
    label: {
        color: colors.secondaryText,
        fontSize: 12,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    headerText: {
        color: colors.text,
        fontSize: 18,
        fontWeight: '700',
        maxWidth: 220,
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
        paddingVertical: 12,
        paddingHorizontal: 20,
    },
    itemSelected: {
        backgroundColor: colors.surface,
    },
    itemText: {
        color: colors.text,
        fontSize: 16,
    },
    itemTextSelected: {
        fontWeight: '700',
    },
});

