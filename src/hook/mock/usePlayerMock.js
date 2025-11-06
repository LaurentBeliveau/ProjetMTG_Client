export function usePlayerMock() {
    return {
        getPlayers: async (gameId) => ({
            data: [
                { id: 1, user_uuid: 'u-1', deck_id: 1, game_id: gameId, color: '#FF0000' },
                { id: 2, user_uuid: 'u-2', deck_id: 3, game_id: gameId, color: '#0000FF' },
            ],
            error: null,
        }),

        addPlayer: async (gameId, payload) => ({
            data: { id: 3, user_uuid: 'u-me', game_id: gameId, ...payload },
            error: null,
        }),

        deletePlayer: async (id) => ({
            data: { deleted: true },
            error: null,
        }),
    };
}