import {Image, ScrollView, StyleSheet, Text, View} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from '../../../src/i18n/I18nProvider';
import colors from '../../../src/theme/colors';
import React, {useEffect, useState} from "react";
import {useApiClient} from "../../../src/hook/useApiClient";
import PlayerBubble from "../../../src/components/game/PlayerBubble";
import {useRouter} from "expo-router";
import {AppHeader} from "../../../src/components/AppHeader";
import { BorderRadius, Spacing, Typography } from "../../../src/theme/design-tokens";
import { Button } from "../../../src/components/ui/button";

/**
 * faut changer la logique de création d'une partie :
 * 1- faire le post /games pour récupérer le pin dès le début (avec le deck et couleur du player host)
 * 2- an cliquant sur start -> faire un post pour chaque players dans la game
 *
 * - Kat (mon erreur quand j'ai fait cette page en mock la première fois)
 */


const MAX_PLAYERS = 4;
const ANONYMOUS_COLORS = [
    '#FF7A18',
    '#FFB347',
    '#FFD93D',
    '#6BCB77',
    '#4D96FF',
    '#845EC2',
];

const pickColor = (usedColors) => {
    const available = ANONYMOUS_COLORS.filter((color) => !usedColors.includes(color));
    const source = available.length ? available : ANONYMOUS_COLORS;
    return source[Math.floor(Math.random() * source.length)];
};

const getPreviewImage = (count) => {
    switch (count) {
        case 2:
            return require('../../../assets/gamePreview/2_players.png');
        case 3:
            return require('../../../assets/gamePreview/3_players.png');
        case 4:
            return require('../../../assets/gamePreview/4_players.png');
        case 5:
            return require('../../../assets/gamePreview/5_players.png');
        default:
            return require('../../../assets/gamePreview/2_players.png');
    }
};

export default function CreateGameScreen() {
    const {t} = useTranslation();
    const router = useRouter();
    const { game } = useApiClient();
    const [players, setPlayers] = useState([]);
    const [anonCounter, setAnonCounter] = useState(1);
    const [pin, setPin] = useState(null);
    const [gameId, setGameId] = useState(null);

    const addPlayer = () => {
        let added = false;
        setPlayers((prev) => {
            if (prev.length >= MAX_PLAYERS) {
                return prev;
            }
            const randomId = Date.now() + Math.floor(Math.random() * 1000);
            const color = pickColor(prev.map((p) => p.color));
            added = true;
            return [
                ...prev,
                {
                    id: randomId,
                    user_uuid: `u-anon-${randomId}`,
                    deck_id: null,
                    color,
                    anonymous: true,
                    anonNumber: anonCounter,
                },
            ];
        });
        if (added) {
            setAnonCounter((prev) => prev + 1);
        }
    };

    const removePlayer = (id) => {
        setPlayers((prev) => prev.filter((p) => p.id !== id));
    };

    const movePlayer = (index, direction) => {
        setPlayers((prevPlayers) => {
            const target = index + direction;
            if (target < 0 || target >= prevPlayers.length) {
                return prevPlayers;
            }
            const updated = [...prevPlayers];
            [updated[index], updated[target]] = [updated[target], updated[index]];
            return updated;
        });
    };

    useEffect(() => {
        const initGame = async () => {
            try {
                const { data, error } = await game.createGame({
                    deck_id: "21",
                    color: "#332211",
                });

                if (error) {
                    console.log("Error creating game:", error);
                    return;
                }

                if (data?.id) {
                    setPin(data.pin);
                    setGameId(data.id);
                }
            } catch (err) {
                console.error("Unexpected error creating game:", err);
            }
        };
        initGame();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const startGame = async () => {
        try {
            for (const player of players) {
                await addPlayer(gameId, {
                    user_uuid: player.user_uuid,
                    deck_id: player.deck_id,
                    color: player.color,
                });
            }

            router.push(`/game/${gameId}`);
        } catch (err) {
            console.error("Error starting game:", err);
        }
    };

    const playerCountLabel = t('create.playerCount', { count: players.length, max: MAX_PLAYERS });
    const canAddPlayer = players.length < MAX_PLAYERS;
    const canStartGame = players.length > 0;
    const previewSource = getPreviewImage(players.length);

    return (
        <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
            <StatusBar style="light" />
            <AppHeader onBack={() => router.back()}/>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerSection}>
                    <Text style={styles.title}>{t('create.title')}</Text>
                    <Text style={styles.subtitle}>{t('create.subtitle')}</Text>
                    <View style={styles.accentLine} />
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>{t('create.pinLabel')}</Text>
                    <Text style={styles.pinValue}>{pin}</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>{t('create.previewTitle')}</Text>
                    <View style={styles.previewContainer}>
                        <Image
                            style={styles.previewImage}
                            source={previewSource}
                            resizeMode="cover"
                        />
                    </View>
                </View>

                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardLabel}>{t('create.playersTitle')}</Text>
                        <Text style={styles.cardMeta}>{playerCountLabel}</Text>
                    </View>
                    {players.length ? (
                        <View style={styles.playerList}>
                            {players.map((item, index) => (
                                <PlayerBubble
                                    key={item.id}
                                    item={item}
                                    index={index}
                                    onRemove={removePlayer}
                                    onMove={movePlayer}
                                />
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.emptyState}>{t('create.empty')}</Text>
                    )}
                    <Button
                        title={canAddPlayer ? t('create.addPlayer') : t('create.limitReached')}
                        variant="primary"
                        fullWidth
                        disabled={!canAddPlayer}
                        onPress={addPlayer}
                        style={[styles.addPlayerButton, !canAddPlayer && styles.disabledButton]}
                    />
                </View>

                <Button
                    title={t('create.start')}
                    size="large"
                    fullWidth
                    onPress={startGame}
                    disabled={!canStartGame}
                />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollView: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 460,
        alignSelf: 'center',
        paddingHorizontal: Spacing.xl,
        paddingBottom: Spacing.xxxl,
        paddingTop: Spacing.xl,
        gap: Spacing.xl,
    },
    headerSection: {
        alignItems: 'center',
        gap: Spacing.sm,
    },
    title: {
        color: colors.accent,
        fontSize: Typography.h1.fontSize,
        fontWeight: '800',
        letterSpacing: 1,
        textTransform: 'uppercase',
        textAlign: 'center',
    },
    subtitle: {
        color: colors.secondaryText,
        fontSize: Typography.bodyLarge.fontSize,
        textAlign: 'center',
        lineHeight: 20,
        maxWidth: 320,
    },
    accentLine: {
        width: 120,
        height: 2,
        backgroundColor: colors.accent,
        opacity: 0.6,
        borderRadius: 1,
    },
    card: {
        width: '100%',
        backgroundColor: colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1.5,
        borderColor: colors.accent,
        padding: Spacing.lg,
        gap: Spacing.md,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardLabel: {
        color: colors.secondaryText,
        fontSize: Typography.label.fontSize,
        letterSpacing: 0.6,
        textTransform: 'uppercase',
    },
    cardMeta: {
        color: colors.text,
        fontSize: Typography.body.fontSize,
        opacity: 0.8,
    },
    pinValue: {
        fontSize: 32,
        fontWeight: '700',
        letterSpacing: 4,
        textAlign: 'center',
        color: colors.text,
    },
    previewContainer: {
        width: '100%',
        height: 160,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        backgroundColor: colors.surfaceHover,
        borderWidth: 1,
        borderColor: `${colors.accent}33`,
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    playerList: {
        gap: Spacing.md,
    },
    emptyState: {
        color: colors.secondaryText,
        fontSize: Typography.body.fontSize,
        textAlign: 'center',
        paddingVertical: Spacing.sm,
    },
    addPlayerButton: {
        backgroundColor: colors.accent,
        borderColor: colors.accent,
    },
    disabledButton: {
        opacity: 0.5,
    },
});
