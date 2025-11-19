import React, { useEffect, useMemo, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {router, useLocalSearchParams} from 'expo-router';
import {
    StyleSheet,
    Alert,
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    Modal,
} from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import PlayerCard from './playerCard';
import palette from '../../src/theme/colors';
import { useApiClient } from '../../src/hook/useApiClient';
import { useTranslation } from '../../src/i18n/I18nProvider';
import { setPlayersList, getPlayersList} from "../../src/lib/playerStore"; // list of players

const INITIAL_LIFE = 40;
console.log("LOADED SESSION PLAYERS:", getPlayersList());

function normalizeParam(value) {
    if (Array.isArray(value)) {
        return value[0];
    }
    return value;
}

function formatPlayers(rawPlayers, joinedPlayerId, t) {
    const formatted = (rawPlayers || []).map((player, index) => ({
        id: player.id,
        game_id: player.game_id,
        name: player.name || t('game.defaultPlayerName', { index: index + 1 }) ||
            `Player ${index + 1}`,
        life: typeof player.life === 'number' ? player.life : INITIAL_LIFE,
        color: player.color || '#f3f3f3',
        isTurn: Boolean(player.isTurn),
        isSelf: joinedPlayerId != null && Number(player.id) === Number(joinedPlayerId),
        user_uuid: player.user_uuid,
    }));

    if (formatted.length > 0 && !formatted.some((p) => p.isTurn)) {
        formatted[0].isTurn = true;
    }

    return formatted;
}

// TODO faire logique fin de game
// TODO changer affichage pour 4 players
export function GameScreen() {
    const params = useLocalSearchParams();
    const gameId = normalizeParam(params.id);
    const joinedPlayerId = normalizeParam(params.joinedPlayerId);
    const {player, turn, game} = useApiClient();
    const {t} = useTranslation();
    // make it so it use the turn somewhere in this function

    const [players, setPlayers] = useState([]);
    const [gameTime, setGameTime] = useState(0);
    const [turnTime, setTurnTime] = useState(0);
    const [isLoadingPlayers, setIsLoadingPlayers] = useState(true);
    const [hasFinished, setHasFinished] = useState(false);
    const [gameDbId, setGameDbId] = useState(null);

    const getGameDbId = async () => {
        if (gameDbId) {
            return gameDbId;
        }

        const {data: games, error} = await game.getGames();

        if (error || !Array.isArray(games)) {
            return null;
        }

        const currentGame = games.find(
            (g) => String(g.pin) === String(gameId) || String(g.id) === String(gameId)
        );

        return currentGame ? currentGame.id : null;
    };

    const winner = useMemo(() => {
        if (hasFinished) return null;
        if (players.length < 2) return null;

        const normalized = players.map((p) => ({
            ...p,
            life: Number(p.life) || 0,
        }));

        const alive = normalized.filter((p) => p.life > 0);

        if (alive.length !== 1) return null;

        const winnerCandidate = alive[0];

        const allOthersDead = normalized.every(
            (p) => p === winnerCandidate || p.life <= 0
        );

        return allOthersDead ? winnerCandidate : null;
    }, [players, hasFinished]);

    const handleFinishGame = async () => {
        if (!winner) return;

        try {
            const resolvedId = await getGameDbId();

            if (!resolvedId) {
                Alert.alert(
                    t('game.errorTitle'),
                    t('game.errorFindGame')
                );
                return;
            }

            const {error: finishError} = await game.finishGame(resolvedId, winner.id);

            if (finishError) {
                Alert.alert(
                    t('game.errorTitle'),
                    t('game.errorFinish')
                );
                return;
            }

            const {error: deleteError} = await game.deleteGame(resolvedId);
            if (deleteError) {
                console.warn('[handleFinishGame] Failed to delete game after finish:', deleteError);
            }

            setHasFinished(true);
            router.push('/');
        } catch {
            Alert.alert(
                t('game.errorTitle'),
                t('game.errorFinish')
            );
        }
    };

    useEffect(() => {
        const interval = setInterval(() => {
            setGameTime((prev) => prev + 1);
            setTurnTime((prev) => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const lockOrientation = async () => {
            try {
                await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
            } catch (err) {
                console.warn('Orientation lock failed:', err.message);
                Alert.alert(t('game.orientationTitle'), t('game.orientationRequired'));
            }
        };

        lockOrientation();
        return () => ScreenOrientation.unlockAsync();
    }, []);

    useEffect(() => {
        if (!gameId) {
            return;
        }

        let isMounted = true;

        const loadPlayers = async () => {
            setIsLoadingPlayers(true);
            try {
                const {data, error} = await player.getPlayers(gameId);
                if (!isMounted) {
                    return;
                }

                if (error) {
                    console.error('Failed to fetch players:', error);
                    Alert.alert(t('game.errorGameTitle'), t('game.errorLoadPlayers'));
                    setPlayers([]);
                    return;
                }

                if (Array.isArray(data) && data.length > 0 && data[0].game_id) {
                    setGameDbId(data[0].game_id);
                }

                setPlayers(formatPlayers(data, joinedPlayerId, t));
            } catch (err) {
                if (!isMounted) {
                    return;
                }
                console.error('Unexpected error while loading players:', err);
                Alert.alert(t('game.errorGameTitle'), t('game.errorLoadPlayersGeneric'));
                setPlayers([]);
            } finally {
                if (isMounted) {
                    setIsLoadingPlayers(false);
                }
            }
        };

        loadPlayers();
        return () => {
            isMounted = false;
        };
        // player client is stable during a session; disabling exhaustive-deps avoids infinite loops
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gameId, joinedPlayerId]);

    // Check si la game existe encore en bd
    useEffect(() => {
        if (!gameId) return;

        let interval = null;
        let isChecking = false;
        let hasRedirected = false;

        const checkGameExists = async () => {
            if (isChecking || hasRedirected) return;
            isChecking = true;

            try {
                const {data: games, error} = await game.getGames();

                if (error || !Array.isArray(games)) {
                    isChecking = false;
                    return;
                }

                // Check if the game exists by pin OR id
                const stillExists = games.some(
                    (g) =>
                        String(g.pin) === String(gameId) ||
                        String(g.id) === String(gameId)
                );

                if (!stillExists) {
                    hasRedirected = true;

                    // Clear players globally + locally
                    setPlayersList([]);
                    setPlayers([]);

                    Alert.alert(
                        t('game.errorTitle'),
                        t('game.errorGameDeleted')
                    );

                    router.push('/');
                }
            } catch (err) {
                console.warn("[checkGameExists] Error:", err);
            } finally {
                isChecking = false;
            }
        };

        // Check every 5 seconds
        interval = setInterval(checkGameExists, 5000);

        return () => clearInterval(interval);
    }, [gameId]);


    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const incrementLife = (id) => {
        setPlayers((prev) =>
            prev.map((p) =>
                p.id === id ? {...p, life: p.life + 1} : p
            )
        );
    };

    const decrementLife = (id) => {
        setPlayers((prev) =>
            prev.map((p) =>
                p.id === id ? {...p, life: Math.max(p.life - 1, 0)} : p
            )
        );
    };

    const nextTurn = async () => {
        const currentPlayer = players.find(p => p.isTurn);
        if (!currentPlayer) return;


        try {
            const payload = {
                player_id: currentPlayer.id.toString(),
                duration_seconds: turnTime.toString(),
            };

            const {error} = await turn.addTurn(2, payload);
            if (error) {
                console.error("Failed to send turn:", error);
                Alert.alert(t('game.errorTitle'), t('game.errorSendTurn'));
            }

            setPlayers((prev) => {
                if (!prev.length) {
                    return prev;
                }
                const currentIndex = prev.findIndex((p) => p.isTurn);
                const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % prev.length;
                return prev.map((p, index) => ({
                    ...p,
                    isTurn: index === nextIndex,
                }));
            });
            setTurnTime(0);

        } catch (error) {
            console.error("Failed to send turn:", error);
            Alert.alert(t('game.errorTitle'), t('game.errorSendTurn'));
        }

    };

    const LeaveGame = async () => {
        try {
            if (joinedPlayerId == null) {
                const resolvedId = await getGameDbId();
                const deleteId = resolvedId ?? gameId;

                await game.deleteGame(deleteId);
            } else {
                const self = players.find((p) => p.isSelf);
                if (self?.user_uuid) {
                    await player.deletePlayer(self.user_uuid);
                }
            }
            setPlayersList([]) // vide la liste des joueurs quand tu quitte la partie
        } catch (err) {
            console.warn('[LeaveGame] Failed to leave game:', err);
            Alert.alert(
                t('game.errorTitle'), t('game.errorLeave'));
        } finally {
            router.push('/');
        }
    };

    const displayPlayers = useMemo(() => players.slice(0, 5), [players]);
    const [p1, p2, p3, p4, p5] = displayPlayers;

    return (
        <SafeAreaView style={styles.containerSafe}>
            {isLoadingPlayers ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={palette.accent}/>
                    <Text style={styles.loadingText}>{t('game.loadingPlayers')}</Text>
                </View>
            ) : (
                <View style={styles.containerPrincipal}>
                    <View style={styles.containerDoubleCard}>
                        {p1 && (
                            <PlayerCard
                                key={p1.id}
                                player={p1.name}
                                life={p1.life}
                                color={p1.color}
                                isTurn={p1.isTurn}
                                isSelf={p1.isSelf}
                                onIncrement={() => incrementLife(p1.id)}
                                onDecrement={() => decrementLife(p1.id)}
                                isReversed
                            />
                        )}
                        {p2 && (
                            <PlayerCard
                                key={p2.id}
                                player={p2.name}
                                life={p2.life}
                                color={p2.color}
                                isTurn={p2.isTurn}
                                isSelf={p2.isSelf}
                                onIncrement={() => incrementLife(p2.id)}
                                onDecrement={() => decrementLife(p2.id)}
                                isReversed
                            />
                        )}
                    </View>

                    <View style={styles.middle}>
                        <Text style={styles.timerText}>{formatTime(gameTime)}</Text>
                        <TouchableOpacity style={styles.customButton} onPress={nextTurn}>
                            <Text style={styles.customButtonText}>{t('game.nextTurn')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.customButton} onPress={LeaveGame}>
                            <Text style={styles.customButtonText}>{t('game.leaveGame')}</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.containerDoubleCard}>
                        {p4 && (
                            <PlayerCard
                                key={p4.id}
                                player={p4.name}
                                life={p4.life}
                                color={p4.color}
                                isTurn={p4.isTurn}
                                isSelf={p4.isSelf}
                                onIncrement={() => incrementLife(p4.id)}
                                onDecrement={() => decrementLife(p4.id)}
                            />
                        )}
                        {p5 && (
                            <PlayerCard
                                key={p5.id}
                                player={p5.name}
                                life={p5.life}
                                color={p5.color}
                                isTurn={p5.isTurn}
                                isSelf={p5.isSelf}
                                onIncrement={() => incrementLife(p5.id)}
                                onDecrement={() => decrementLife(p5.id)}
                            />
                        )}
                    </View>
                </View>
            )}
            {p3 && !isLoadingPlayers && (
                <View style={styles.containerSimpleCard}>
                    <PlayerCard
                        key={p3.id}
                        player={p3.name}
                        life={p3.life}
                        color={p3.color}
                        isTurn={p3.isTurn}
                        isSelf={p3.isSelf}
                        onIncrement={() => incrementLife(p3.id)}
                        onDecrement={() => decrementLife(p3.id)}
                        isEdge
                    />
                </View>
            )}
            {winner && joinedPlayerId == null && !hasFinished && (
                <Modal
                    animationType="fade"
                    transparent
                    visible
                    onRequestClose={() => {
                    }}
                >
                    <View style={styles.modalBackdrop}>
                        <View style={styles.modalCard}>
                            <Text style={styles.modalTitle}>{t('game.finishModalTitle')}</Text>
                            <Text style={styles.modalText}>
                                {
                                    t('game.finishModalBody', {
                                        name: winner.name,
                                    })
                                }
                            </Text>

                            <TouchableOpacity style={styles.modalButton} onPress={handleFinishGame}>
                                <Text style={styles.modalButtonText}>{t('game.finishModalButton')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    containerSafe: {
        flex: 1,
        backgroundColor: palette.background,
        paddingTop: 20,
        flexDirection: 'row',
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    loadingText: {
        color: palette.secondaryText,
        fontSize: 18,
        fontWeight: '600',
    },
    containerPrincipal: {
        flex: 1,
        paddingHorizontal: 20,
        gap: 20,
    },
    containerDoubleCard: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'stretch',
        minHeight: 120,
        gap: 20,
    },
    middle: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 40,
    },
    containerSimpleCard: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingLeft: 20,
    },
    customButton: {
        backgroundColor: palette.accent,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    customButtonText: {
        color: palette.background,
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    timerText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: palette.text,
        backgroundColor: 'rgba(120,120,120,0.25)',
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 10,
        overflow: 'hidden',
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalCard: {
        width: '80%',
        maxWidth: 400,
        backgroundColor: palette.surface,
        borderRadius: 12,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: palette.accent,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: palette.text,
        marginBottom: 8,
        textAlign: 'center',
    },
    modalText: {
        fontSize: 16,
        color: palette.secondaryText,
        textAlign: 'center',
        marginBottom: 20,
    },
    modalButton: {
        backgroundColor: palette.accent,
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    modalButtonText: {
        color: palette.background,
        fontSize: 16,
        fontWeight: '700',
    },
});

/* NEVER DELETE THIS LINE, I SPEND WAY TOO MUCH TIME TO FIGURE THIS OUT */
export default GameScreen;
