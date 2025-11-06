export function useDeckMock() {
    return {
        getDecks: async () => ({
            data: [
                {
                    id: 1,
                    user_uuid: '1',
                    info: {
                        name: 'Mono Red Aggro',
                        price: 125.99,
                        salt: 3,
                        colors: [{ name: 'Red', hex: '#FF0000' }],
                    },
                    stats: { game_played: 20, win: 12, lose: 8, win_rate: 0.6 },
                },
                {
                    id: 2,
                    user_uuid: '2',
                    info: {
                        name: 'Control Bleu',
                        price: 200.5,
                        salt: 1,
                        colors: [{ name: 'Blue', hex: '#0000FF' }],
                    },
                    stats: { game_played: 15, win: 9, lose: 6, win_rate: 0.6 },
                },
                {
                    id: 3,
                    user_uuid: '1',
                    info: {
                        name: 'Deck Bleu',
                        price: 125.99,
                        salt: 1,
                        colors: [{ name: 'Blue', hex: '#004dfd' }, { name: 'Green', hex: '#00e30d' }],
                    },
                    stats: { game_played: 10, win: 5, lose: 5, win_rate: 0.5 },
                },
            ],
            error: null,
        }),

        createDeck: async (payload) => ({
            data: {
                id: Math.floor(Math.random() * 1000),
                user_uuid: 'mock-user',
                info: {
                    name: payload.name,
                    price: payload.price,
                    salt: payload.salt,
                    colors: (payload.colors_id || []).map((id) => {
                        // tu peux mapper tes ids vers des couleurs mockées
                        if (id === 1) return { name: 'Red', hex: '#FF0000' };
                        if (id === 2) return { name: 'Blue', hex: '#0000FF' };
                        return { name: 'Unknown', hex: '#999999' };
                    }),
                },
                stats: { game_played: 0, win: 0, lose: 0, win_rate: 0 },
            },
            error: null,
        }),

        updateDeck: async (id, payload) => ({
            data: {
                id,
                user_uuid: 'mock-user',
                info: {
                    name: payload.name,
                    price: payload.price,
                    salt: payload.salt,
                    colors: [],
                },
                stats: { game_played: 0, win: 0, lose: 0, win_rate: 0 },
            },
            error: null,
        }),

        deleteDeck: async (id) => ({
            data: { deleted: true },
            error: null,
        }),
    };
}