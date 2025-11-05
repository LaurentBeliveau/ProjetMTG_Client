import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import colors from '../../src/theme/colors';
import ActionButton from '../../src/components/ActionButton';
import DeckDropdown from '../../src/components/DeckDropdown';
import DeckStatsBox from '../../src/components/DeckStatsBox';
import UserStatsBox from "../../src/components/UserStatsBox";
import { useApiClient } from "../../src/hook/useApiClient";

export default function StatsScreen() {
    const router = useRouter();
    const { deck, userMock} = useApiClient();

    const [user, setUser] = useState(null);
    const [decks, setDecks] = useState([]);
    const [selectedDeck, setSelectedDeck] = useState(null);

    // va falloir changer la récupération du uuid
    console.log(userMock.getUserDetail('1'))

    useEffect(() => {
        // Mock: load user 1
        const userData = userMock.getUserDetail('1');
        setUser(userData);
        console.log(user);

        const fetchDecks = async () => {
            const { data } = await deck.getDecks();
            const filtered = data.filter((d) => d.user_uuid === '1');
            setDecks(filtered);
            setSelectedDeck(filtered[0]);
        };
        fetchDecks();
    }, []);

    //if (!user || !selectedDeck) return null;

    return (
        <SafeAreaView style={styles.container}>
            {/* Top Header */}
            <View style={styles.header}>
                <TouchableOpacity >
                    <ActionButton label={"Back"} onPress={() => router.push('/')}/>
                </TouchableOpacity>
            </View>

            {/* Title */}
            <Text style={styles.title}>Stats</Text>

             Player Stats Box
            <UserStatsBox
                username={user.info.username}
                winRate={user.stats.win_rate}
                timePerTour={user.stats.time_per_turn}
            />

            {/* Deck Dropdown */}
            <DeckDropdown
                decks={decks}
                selectedDeck={selectedDeck}
                onSelect={setSelectedDeck}
            />

            {/* Deck Stats Box */}
            <DeckStatsBox deck={selectedDeck} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        alignItems: 'center',
        paddingVertical: 24,
        paddingHorizontal: 16,
    },
    header: {
        width: '100%',
        alignItems: 'flex-end',
        marginBottom: 12,
    },
    title: {
        backgroundColor: colors.surface,
        color: colors.text,
        fontSize: 24,
        fontWeight: '700',
        textAlign: 'center',
        paddingVertical: 8,
        paddingHorizontal: 32,
        borderRadius: 10,
        marginBottom: 20,
        elevation: 2,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
});
