export function useGameStatMock() {
    return {
        getGameStats: async () => ({
            data: [{ id: 1, game_id: 1, duration_seconds: 300, winner_id: 1 }],
            error: null,
        }),

        addGameStat: async (payload) => ({
            data: { id: 2, ...payload },
            error: null,
        }),

        deleteGameStat: async (id) => ({
            data: { deleted: true },
            error: null,
        }),
    };
}