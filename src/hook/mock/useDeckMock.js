const MOCK_USER_ID = "mock-user-123";

export function useDeckMock() {
    return {
        getDecks: async () => ({
            data: [
                {
                    id: 1,
                    user_uuid: MOCK_USER_ID,
                    info: {
                        name: "Mono Red Aggro",
                        price: 125.99,
                        salt: 3,
                        colors: [{ name: "Red", hex: "#FF0000" }],
                    },
                    stats: { game_played: 20, win: 12, lose: 8, win_rate: 0.6 },
                },
                {
                    id: 2,
                    user_uuid: MOCK_USER_ID,
                    info: {
                        name: "Control Bleu",
                        price: 200.5,
                        salt: 1,
                        colors: [{ name: "Blue", hex: "#0000FF" }],
                    },
                    stats: { game_played: 15, win: 9, lose: 6, win_rate: 0.6 },
                },
                {
                    id: 3,
                    user_uuid: MOCK_USER_ID,
                    info: {
                        name: "Elfes Verts",
                        price: 89.99,
                        salt: 2,
                        colors: [{ name: "Green", hex: "#00FF00" }],
                    },
                    stats: { game_played: 25, win: 18, lose: 7, win_rate: 0.72 },
                },
            ],
            error: null,
        }),

        getDeckStatistics: async (_userId) => ({
            data: [
                {
                    id: 1,
                    deck_id: 1,
                    game_played: 20,
                    win: 12,
                    lose: 8,
                    win_rate: 60,  // Backend format : 60 (sera divisé par 100)
                    time_per_turn: 45,
                    deck: {
                        name: "Mono Red Aggro",
                        price: 125.99,
                        salt: 3,
                        colors: [{ name: "Red", hex: "#FF0000" }],
                    },
                },
                {
                    id: 2,
                    deck_id: 2,
                    game_played: 15,
                    win: 9,
                    lose: 6,
                    win_rate: 60,
                    time_per_turn: 52,
                    deck: {
                        name: "Control Bleu",
                        price: 200.5,
                        salt: 1,
                        colors: [{ name: "Blue", hex: "#0000FF" }],
                    },
                },
                {
                    id: 3,
                    deck_id: 3,
                    game_played: 25,
                    win: 18,
                    lose: 7,
                    win_rate: 72,
                    time_per_turn: 38,
                    deck: {
                        name: "Elfes Verts",
                        price: 89.99,
                        salt: 2,
                        colors: [{ name: "Green", hex: "#00FF00" }],
                    },
                },
            ],
            error: null,
        }),

        createDeck: async (payload) => ({
            data: {
                id: Math.floor(Math.random() * 1000),
                user_uuid: MOCK_USER_ID,
                info: {
                    name: payload.name,
                    price: payload.price,
                    salt: payload.salt,
                    colors: (payload.colors_id || []).map((id) => {
                        if (id === 1) return { name: "Red", hex: "#FF0000" };
                        if (id === 2) return { name: "Blue", hex: "#0000FF" };
                        if (id === 3) return { name: "Green", hex: "#00FF00" };
                        if (id === 4) return { name: "White", hex: "#FFFFFF" };
                        if (id === 5) return { name: "Black", hex: "#000000" };
                        return { name: "Unknown", hex: "#999999" };
                    }),
                },
                stats: { game_played: 0, win: 0, lose: 0, win_rate: 0 },
            },
            error: null,
        }),

        updateDeck: async (id, payload) => ({
            data: {
                id,
                user_uuid: MOCK_USER_ID,
                info: {
                    name: payload.name,
                    price: payload.price,
                    salt: payload.salt,
                    colors: (payload.colors_id || []).map((id) => {
                        if (id === 1) return { name: "Red", hex: "#FF0000" };
                        if (id === 2) return { name: "Blue", hex: "#0000FF" };
                        if (id === 3) return { name: "Green", hex: "#00FF00" };
                        if (id === 4) return { name: "White", hex: "#FFFFFF" };
                        if (id === 5) return { name: "Black", hex: "#000000" };
                        return { name: "Unknown", hex: "#999999" };
                    }),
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
