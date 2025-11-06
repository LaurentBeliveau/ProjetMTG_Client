import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from "../../theme/colors";

export default function UserStatsBox({ username, winRate, timePerTour }) {
    return (
        <View style={styles.box}>
            <View>
                <Text style={styles.text}>{username}</Text>
                <Text style={styles.subtext}>Win Rate : {Math.round(winRate * 100)}%</Text>
            </View>
            <View>
                <Text style={styles.text}>Private</Text>
                <Text style={styles.subtext}>Time/Tour : {timePerTour}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    box: {
        width: '90%',
        backgroundColor: colors.box,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        marginBottom: 20,
        elevation: 2,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    text: {
        color: colors.text,
        fontSize: 18,
        fontWeight: '600',
    },
    subtext: {
        color: colors.text,
        fontSize: 14,
        marginTop: 4,
    },
});

