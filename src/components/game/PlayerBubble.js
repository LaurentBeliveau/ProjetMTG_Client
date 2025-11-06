import {Text, StyleSheet, TouchableOpacity, View} from "react-native";
import {Ionicons} from "@expo/vector-icons";
import colors from "../../theme/colors";

export default function PlayerBubble({ item, index, onRemove, onMove }) {
    const deckInfo = item.deck?.info;
    const stats = item.deck?.stats;
    return (
        <View style={styles.playerRow}>
            <View style={styles.playerInfo}>
                <Text style={styles.playerIndex}>{index + 1}.</Text>

                <View style={styles.playerCard}>
                    <View style={styles.infoContainer}>
                        <View style={styles.topRow}>
                            <Text style={styles.playerName}>
                                {item.anonymous ? `Anonyme ${item.id}` : `Player ${item.id}`}
                            </Text>
                            <View style={[styles.colorBox, { backgroundColor: item.color }]} />
                        </View>
                        {deckInfo && (
                            <View style={styles.deckSection}>
                                <Text style={styles.deckName}>{deckInfo.name}</Text>
                                <Text style={styles.winRate}>
                                    Win rate: {Math.round(stats?.win_rate * 100)}%
                                </Text>
                            </View>
                        )}
                    </View>

                </View>

                <TouchableOpacity onPress={() => onRemove(item.id)}>
                    <Ionicons name="close-circle" size={22} color="#F8F4E8" />
                </TouchableOpacity>
            </View>

            <View style={styles.moveButtons}>
                <TouchableOpacity onPress={() => onMove(index, -1)}>
                    <Ionicons name="arrow-up" size={20} color="#F8F4E8" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onMove(index, 1)}>
                    <Ionicons name="arrow-down" size={20} color="#F8F4E8" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    playerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: 8,
        marginVertical: 6,
        padding: 10,
    },
    playerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    playerIndex: {
        color: colors.text,
        fontWeight: 'bold',
        fontSize: 16,
        width: 20,
    },
    playerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#550000',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    infoContainer: {
        flexDirection: 'column',
        justifyContent: 'center',
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    playerName: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
        marginRight: 8,
    },
    colorBox: {
        width: 20,
        height: 20,
        borderRadius: 4,
    },
    moveButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    deckName: {
        color: colors.text,
        fontSize: 14,
    },
    deckSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    winRate: {
        color: colors.secondaryText,
        fontSize: 12,
    },
});