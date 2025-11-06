import {Text, StyleSheet, TouchableOpacity, View} from "react-native";
import {Ionicons} from "@expo/vector-icons";

export default function PlayerBubble({ item, index, onRemove, onMove }) {
    return (
        <View style={styles.playerRow}>
            <View style={styles.playerInfo}>
                <Text style={styles.playerIndex}>{index + 1}.</Text>

                <View style={styles.playerCard}>
                    <Text style={styles.playerName}>
                        {item.anonymous ? `Anonyme ${item.id}` : `Player ${item.id}`}
                    </Text>
                    <View style={[styles.colorBox, { backgroundColor: item.color }]} />
                </View>

                <TouchableOpacity onPress={() => onRemove(item.id)}>
                    <Ionicons name="close-circle" size={22} color="#ccc" />
                </TouchableOpacity>
            </View>

            <View style={styles.moveButtons}>
                <TouchableOpacity onPress={() => onMove(index, -1)}>
                    <Ionicons name="arrow-up" size={20} color="white" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onMove(index, 1)}>
                    <Ionicons name="arrow-down" size={20} color="white" />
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
        backgroundColor: '#7B0000',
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
        color: 'white',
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
});