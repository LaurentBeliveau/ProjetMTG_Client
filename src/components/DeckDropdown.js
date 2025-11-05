import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from "../theme/colors";

export default function DeckDropdown({ decks, selectedDeck, onSelect }) {
    const [open, setOpen] = useState(false);

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.header}
                onPress={() => setOpen(!open)}
            >
                <Text style={styles.headerText}>Deck</Text>
                <Text style={styles.arrow}>{open ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {open && (
                <View style={styles.dropdown}>
                    {decks.map((deck) => (
                        <TouchableOpacity
                            key={deck.id}
                            onPress={() => {
                                onSelect(deck);
                                setOpen(false);
                            }}
                        >
                            <Text style={styles.item}>{deck.info.name}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '60%',
        marginBottom: 20,
    },
    header: {
        backgroundColor: colors.surface,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
    },
    headerText: {
        color: colors.text,
        fontWeight: '700',
        fontSize: 18,
    },
    arrow: {
        color: colors.text,
        fontSize: 16,
    },
    dropdown: {
        backgroundColor: colors.surfaceHover,
        borderBottomLeftRadius: 8,
        borderBottomRightRadius: 8,
        paddingVertical: 6,
    },
    item: {
        color: colors.text,
        paddingVertical: 8,
        paddingHorizontal: 12,
        fontSize: 16,
    },
});

