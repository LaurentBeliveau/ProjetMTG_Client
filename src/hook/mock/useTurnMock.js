export function useTurnMock() {
    return {
        getTurns: async (gameId) => ({
            data: [{ id: 1, player_id: 1, duration_seconds: 45 }],
            error: null,
        }),

        addTurn: async (gameId, payload) => ({
            data: { id: 2, game_id: gameId, ...payload },
            error: null,
        }),

        deleteTurn: async (id) => ({
            data: { deleted: true },
            error: null,
        }),
    };
}