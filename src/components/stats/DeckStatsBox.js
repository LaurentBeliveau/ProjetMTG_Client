// src/components/stats/DeckStatsBox.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from "../../theme/colors";
import { useTranslation } from "../../i18n/I18nProvider";

export default function DeckStatsBox({ deck }) {
    const { t } = useTranslation();

    if (!deck) return null;

    const info = deck.info ?? {};
    const stats = deck.stats ?? {};
    const colorList = info.colors ?? [];

    const statItems = [
        { label: t('stats.gamePlayed'), value: stats.game_played ?? 0 },
        { label: t('stats.win'), value: stats.win ?? 0 },
        { label: t('stats.lost'), value: stats.lose ?? 0 },
        {
            label: t('stats.wR'),
            value: `${Math.round((stats.win_rate ?? 0) * 100)}%`,
        },
        { label: t('stats.price'), value: `${info.price ?? 0}$` },
        { label: t('stats.salt'), value: info.salt ?? 0 },
    ];

    return (
        <View style={styles.card}>
            <View style={styles.headerRow}>
                <Text style={styles.deckName}>{info.name}</Text>
                <View style={styles.metaBadge}>
                    <Text style={styles.metaText}>{statItems[3].value}</Text>
                </View>
            </View>

            <View style={styles.statGrid}>
                {statItems.map((item) => (
                    <View key={item.label} style={styles.statItem}>
                        <Text style={styles.statLabel}>{item.label}</Text>
                        <Text style={styles.statValue}>{item.value}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.colorsSection}>
                <Text style={styles.colorsLabel}>{t('stats.colors')}</Text>
                <View style={styles.colorsRow}>
                    {colorList.length > 0 ? (
                        colorList.map((c, idx) => (
                            <View
                                key={`${c.hex}-${idx}`}
                                style={[
                                    styles.colorBox,
                                    { backgroundColor: c.hex || '#999' },
                                ]}
                            />
                        ))
                    ) : (
                        <Text style={styles.noColorText}>
                            {t('stats.noColors') ?? 'Aucune couleur'}
                        </Text>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: '100%',
        backgroundColor: colors.surfaceHover,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.accent,
        padding: 20,
        gap: 20,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 4,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    deckName: {
        color: colors.text,
        fontSize: 20,
        fontWeight: '700',
    },
    metaBadge: {
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.accent,
        paddingHorizontal: 14,
        paddingVertical: 4,
    },
    metaText: {
        color: colors.accent,
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.6,
        textTransform: 'uppercase',
    },
    statGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    statItem: {
        width: '48%',
        backgroundColor: colors.surface,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
    },
    statLabel: {
        color: colors.secondaryText,
        fontSize: 12,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
        marginBottom: 8,
    },
    statValue: {
        color: colors.text,
        fontSize: 18,
        fontWeight: '700',
    },
    colorsSection: {
        gap: 8,
    },
    colorsLabel: {
        color: colors.secondaryText,
        fontSize: 12,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
    },
    colorsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
    },
    colorBox: {
        width: 28,
        height: 28,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.background,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3,
        elevation: 2,
    },
    noColorText: {
        color: colors.secondaryText,
        fontSize: 12,
        fontStyle: 'italic',
    },
});
