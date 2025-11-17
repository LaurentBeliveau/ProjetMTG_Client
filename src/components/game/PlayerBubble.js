import {Text, StyleSheet, TouchableOpacity, View} from "react-native";
import {Ionicons} from "@expo/vector-icons";
import colors from "../../theme/colors";
import { BorderRadius, Spacing } from "../../theme/design-tokens";
import { useTranslation } from "../../i18n/I18nProvider";

const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

export default function PlayerBubble({ item, index, onRemove, onMove }) {
    const { t } = useTranslation();
    const deckInfo = item.deck?.info;
    const stats = item.deck?.stats;
    const anonymousLabel = `${t('create.anonymousPrefix')} ${item.anonNumber ?? index + 1}`;
    const playerLabel = item.anonymous ? anonymousLabel : item.username || `Player ${item.id}`;
    return (
        <View style={styles.playerRow}>
            <View style={styles.playerInfo}>
                <Text style={styles.playerIndex}>{index + 1}.</Text>

                <View style={styles.playerCard}>
                    <View style={styles.infoContainer}>
                        <View style={styles.topRow}>
                            <Text style={styles.playerName}>{playerLabel}</Text>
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

                <TouchableOpacity hitSlop={HIT_SLOP} onPress={() => onRemove(item.id)}>
                    <Ionicons name="close-circle" size={22} color="#F8F4E8" />
                </TouchableOpacity>
            </View>

            <View style={styles.moveButtons}>
                <TouchableOpacity hitSlop={HIT_SLOP} onPress={() => onMove(index, -1)}>
                    <Ionicons name="arrow-up" size={20} color="#F8F4E8" />
                </TouchableOpacity>
                <TouchableOpacity hitSlop={HIT_SLOP} onPress={() => onMove(index, 1)}>
                    <Ionicons name="arrow-down" size={20} color="#F8F4E8" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    playerRow: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.surfaceHover,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: `${colors.accent}33`,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        gap: Spacing.md,
    },
    playerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: Spacing.sm,
    },
    playerIndex: {
        color: colors.text,
        fontWeight: 'bold',
        fontSize: 16,
        width: 24,
        textAlign: 'center',
    },
    playerCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#550000',
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.sm,
    },
    infoContainer: {
        flexDirection: 'column',
        justifyContent: 'center',
        flex: 1,
        gap: 2,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: Spacing.sm,
    },
    playerName: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
        flex: 1,
    },
    colorBox: {
        width: 20,
        height: 20,
        borderRadius: 4,
    },
    moveButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    deckName: {
        color: colors.text,
        fontSize: 14,
    },
    deckSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    winRate: {
        color: colors.secondaryText,
        fontSize: 12,
    },
});
