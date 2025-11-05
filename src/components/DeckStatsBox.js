import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from "../theme/colors";

export default function DeckStatsBox({ deck }) {
    const { info, stats } = deck;

    return (
        <View style={styles.box}>
            <View style={styles.row}>
                <Text style={styles.text}><b>Name</b> : {info.name}</Text>
                <Text style={styles.text}><b>Game played</b> : {stats.game_played.toString()}</Text>
            </View>
            <View style={styles.row}>
                <Text style={styles.text}><b>Price</b> : {info.price}$</Text>
                <Text style={styles.text}><b>Win Rate</b> : {Math.round(stats.win_rate * 100)}%</Text>
            </View>
            <View style={styles.row}>
                <Text style={styles.text}><b>Salt</b> : {info.salt}</Text>
                <Text style={styles.text}><b>Win</b> : {stats.win.toString()}</Text>
            </View>
            <View style={styles.row}>
                <View style={{flexDirection: 'row', justifyContent: 'center'}}>
                    <Text style={styles.text}><b>Colors</b> :</Text>
                    <View style={styles.colors}>
                        {info.colors.map((c) => (
                            <View
                                key={c.hex}
                                style={[styles.colorBox, { backgroundColor: c.hex }]}
                            />
                        ))}
                    </View>
                </View>

                <Text style={styles.text}><b>Lost</b> : {stats.lose.toString()}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    box: {
        width: '90%',
        backgroundColor: colors.box,
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        elevation: 2,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 4,
    },
    text: {
        color: colors.text,
        fontSize: 14,
    },
    colors: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 6,
        gap: 6,
    },
    colorBox: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: colors.text,
    },
});

