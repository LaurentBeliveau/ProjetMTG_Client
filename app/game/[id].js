import React, {useEffect, useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
//import {useLocalSearchParams} from 'expo-router';
//import colors from '../../src/theme/colors';
//import {useTranslation} from '../../src/i18n/I18nProvider';
import {StyleSheet, Alert, View, Text, TouchableOpacity} from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import PlayerCard from './playerCard';

export default function GameScreen() {
    //const {id} = useLocalSearchParams();
    //const {t} = useTranslation();
//TODO: gerer les couleurs personnalisées des joueurs
    const [players, setPlayers] = useState([
        { id: 1, name: 'Joueur 1', life: 20, isTurn: true },
        { id: 2, name: 'Joueur 2', life: 20, isTurn: false },
        { id: 3, name: 'Joueur 3', life: 20, isTurn: false },
        { id: 4, name: 'Joueur 4', life: 20, isTurn: false },
        { id: 5, name: 'Joueur 5', life: 20, isTurn: false },
    ]);

    // Timer of the game
    const [elapsedTime, setElapsedTime] = useState(0);
    useEffect(() => {
        const interval = setInterval(() => {
            setElapsedTime((prev) => prev + 1);
        }, 1000);

        // nettoyage à la fermeture du composant
        return () => clearInterval(interval);
    }, []);
    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs
            .toString()
            .padStart(2, '0')}`;
    };

    useEffect(() => {
        const lockOrientation = async () => {
            try {
                await ScreenOrientation.lockAsync(
                    ScreenOrientation.OrientationLock.LANDSCAPE
                );
            } catch (err) {
                console.warn('Orientation lock failed:', err.message);
                Alert.alert('Orientation', 'Le mode paysage est requis.');
            }
        };

        lockOrientation();
        return () => ScreenOrientation.unlockAsync();
    }, []);

    const incrementLife = (id) => {
        setPlayers((prev) =>
            prev.map((p) =>
                p.id === id ? { ...p, life: p.life + 1 } : p
            )
        );
    };

    // Cannot go below 0
    const decrementLife = (id) => {
        setPlayers((prev) =>
            prev.map((p) =>
                p.id === id
                    ? { ...p, life: Math.max(p.life - 1, 0) }
                    : p
            )
        );
    };

    const nextTurn = () => {
        setPlayers((prev) => {
            const currentIndex = prev.findIndex((p) => p.isTurn);
            const nextIndex = (currentIndex + 1) % prev.length;
            return prev.map((p, index) => ({
                ...p,
                isTurn: index === nextIndex,
            }));
        });
    };

    //TODO: implement leave game functionality
    const LeaveGame = () => {};

    return (
        <SafeAreaView style={styles.containerSafe}>
            <View style={styles.containerPrincipal}>
                <View style={styles.containerDoubleCard}>
                    <PlayerCard
                        player={players[0].name}
                        life={players[0].life}
                        isTurn={players[0].isTurn}
                        onIncrement={() => incrementLife(players[0].id)}
                        onDecrement={() => decrementLife(players[0].id)}
                        isReversed={true} />
                    <PlayerCard
                        player={players[1].name}
                        life={players[1].life}
                        isTurn={players[1].isTurn}
                        onIncrement={() => incrementLife(players[1].id)}
                        onDecrement={() => decrementLife(players[1].id)}
                        isReversed={true} />
                </View>
                <View style={styles.middle}>
                    <Text style={styles.timerText}>{formatTime(elapsedTime)}</Text>
                    <TouchableOpacity style={styles.customButton} onPress={nextTurn}>
                        <Text style={styles.customButtonText}>Prochain Tour</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.customButton} onPress={LeaveGame}>
                        <Text style={styles.customButtonText}>Quitter</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.containerDoubleCard}>
                    <PlayerCard
                        player={players[4].name}
                        life={players[4].life}
                        isTurn={players[4].isTurn}
                        onIncrement={() => incrementLife(players[4].id)}
                        onDecrement={() => decrementLife(players[4].id)}
                    />
                    <PlayerCard
                        player={players[3].name}
                        life={players[3].life}
                        isTurn={players[3].isTurn}
                        onIncrement={() => incrementLife(players[3].id)}
                        onDecrement={() => decrementLife(players[3].id)}/>
                </View>
            </View>
            <View style={styles.containerSimpleCard}>
                <PlayerCard
                    player={players[2].name}
                    life={players[3].life}
                    isTurn={players[2].isTurn}
                    onIncrement={() => incrementLife(players[2].id)}
                    onDecrement={() => decrementLife(players[2].id)}
                    isEdge={true} />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    containerSafe: {
        flex: 1,
        backgroundColor: '#000000',
        paddingTop: 20,
        flexDirection: 'row',
    },
    containerPrincipal: {
        flex: 1,
    },
    containerDoubleCard: {
        flex: 1,               // chaque ligne = 50 % de la hauteur
        flexDirection: 'row',
        justifyContent: 'space-evenly', // espace égal entre les cartes
        alignItems: 'stretch',          // cartes à même hauteur
        minHeight: 70,
        gap: 20,
    },
    middle: {
        flex: 1,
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
    simpleCard: {
        transform: [{ rotate: '90deg' }],
    },
    customButton: {
        backgroundColor: '#6d080c',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    customButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    timerText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#ffffff',
        backgroundColor: 'rgba(120,120,120,0.25)', // léger fond semi-transparent pour contraste
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 10,
        overflow: 'hidden',
        minWidth: 130,
        paddingLeft:20,
    },
});