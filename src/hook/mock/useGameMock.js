export function useGameMock() {
    return {
        getGames: async () => ({
            data: [
                { id: 1, name: 'Partie test 1', status: 'ongoing' },
                { id: 2, name: 'Partie test 2', status: 'finished' },
            ],
            error: null,
        }),

        createGame: async (payload) => ({
            data: { id: 3, ...payload },
            error: null,
        }),

        deleteGame: async (id) => ({
            data: { deleted: true },
            error: null,
        }),
    };
}