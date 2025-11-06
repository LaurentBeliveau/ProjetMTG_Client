import {FlatList, StyleSheet, Text, TouchableOpacity, View, Image} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from '../../../src/i18n/I18nProvider';
import colors from '../../../src/theme/colors';
import React, {useEffect, useState} from "react";
import {useApiClient} from "../../../src/hook/useApiClient";
import {Ionicons} from "@expo/vector-icons";
import PlayerBubble from "../../../src/components/game/PlayerBubble";
import {useRouter} from "expo-router";
import {AppHeader} from "../../../src/components/AppHeader";

export default function CreateGameScreen() {
    const {t} = useTranslation();
    const router = useRouter();
    const { player, game, deck } = useApiClient();
    const [players, setPlayers] = useState([]);
    const [decks, setDecks] = useState([]);
    const [gameId, setGameId] = useState(null);
    const [pin] = useState('316 002'); // fake pin

    useEffect(() => {
        const fetchData = async () => {
            const [{ data: playerData, error: playerError }, { data: deckData, error: deckError }] =
                await Promise.all([player.getPlayers(gameId), deck.getDecks()]);

            if (!playerError && !deckError && playerData && deckData) {
                // merge player and deck info
                const merged = playerData.map((p) => {
                    const playerDeck = deckData.find((d) => d.id === p.deck_id);
                    return {
                        ...p,
                        deck: playerDeck || null,
                    };
                });
                setPlayers(merged);
                setDecks(deckData);
            }
        };
        fetchData();
    }, []);

    const addPlayer = async () => {
        const randomId = Math.floor(Math.random() * 100000);
        const payload = {
            id: randomId,
            user_uuid: `u-anon-${randomId}`,
            game_id: gameId,
            deck_id: null,
            color: '#555555',
            anonymous: true,
        };

        const { data, error } = await player.addPlayer(gameId, payload);
        if (!error && data) {
            setPlayers((prev) => [...prev, data]);
        }
    };

    const removePlayer = async (id) => {
        const { error } = await player.deletePlayer(id);
        if (!error) {
            setPlayers((prev) => prev.filter((p) => p.id !== id));
        }
    };

    const movePlayer = (index, direction) => {
        const newPlayers = [...players];
        const target = index + direction;
        if (target < 0 || target >= newPlayers.length) return;
        [newPlayers[index], newPlayers[target]] = [newPlayers[target], newPlayers[index]];
        setPlayers(newPlayers);
    };
    const startGame = async () => {
        try {
            const { data, error } = await game.createGame({
                players: players.map(p => ({
                    user_uuid: p.user_uuid || null,
                    deck_id: p.deck_id || null,
                    color: p.color || '#555555',
                    anonymous: p.anonymous || false,
                })),
            });

            if (error) {
                console.error('Error creating game:', error);
                return;
            }

            if (data && data.id) {
                setGameId(data.id);
                router.push(`/game/${data.id}`);
            }
        } catch (err) {
            console.error('Unexpected error creating game:', err);
        }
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
                return null; // no preview for this count
        }
    };

    return (
        <SafeAreaView style={styles.header}>
            <AppHeader onBack={() => router.back()}/>

            <View style={styles.container}>

                <Text style={styles.pin}>PIN : {pin}</Text>

                <View style={styles.previewContainer}>
                    <Image
                        style={styles.previewImage}
                        source={getPreviewImage(players.length)}
                        resizeMode="stretch"
                    />
                </View>

                <FlatList
                    data={players}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item, index }) => (
                        <PlayerBubble
                            item={item}
                            index={index}
                            onRemove={removePlayer}
                            onMove={movePlayer}
                        />
                    )}
                    style={styles.list}
                />

                {players.length < 5 && (
                    <TouchableOpacity onPress={addPlayer} style={styles.addButton}>
                        <Ionicons name="add" size={28} color="white" />
                    </TouchableOpacity>
                )}

                {/* Start button */}
                <TouchableOpacity style={styles.startButton}
                                  onPress={() => startGame()}
                >
                    <Text style={styles.startText}>{t('create.start')}</Text>
                </TouchableOpacity>
            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        flex: 1,
        backgroundColor: colors.background,
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    pin: {
        fontSize: 30,
        color: colors.background,
        backgroundColor: colors.box,
        paddingHorizontal: 20,
        paddingVertical: 5,
        borderRadius: 6,
        marginTop: 10,
        fontWeight: 'bold',
    },
    previewContainer: {
        backgroundColor: '#d3d3d3',
        width: '90%',
        height: 120,
        marginVertical: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
    },
    previewImage: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },
    previewText: {
        color: '#444',
    },
    list: {
        width: '90%',
    },
    addButton: {
        backgroundColor: colors.surface,
        borderRadius: 50,
        padding: 10,
        marginVertical: 10,
    },
    startButton: {
        backgroundColor: colors.surface,
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 60,
        marginTop: 10,
        marginBottom: 10,
    },
    startText: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
    },
});