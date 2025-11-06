const games = [
    { id: 316002, name: 'Salon 316002', status: 'waiting' },
    { id: 1, name: 'Partie test 1', status: 'ongoing' },
    { id: 2, name: 'Partie test 2', status: 'finished' },
];

let nextGameId = 3;

export function useGameMock() {
    return {
        getGames: async () => ({
            data: games.map((game) => ({ ...game })),
            error: null,
        }),

        createGame: async (payload) => {
            const newGame = {
                id: nextGameId++,
                name: payload?.name || `Partie ${nextGameId - 1}`,
                status: 'ongoing',
                ...payload,
            };
            games.push(newGame);
            return {
                data: { ...newGame },
                error: null,
            };
        },

        deleteGame: async (id) => {
            const index = games.findIndex((game) => game.id === id);
            if (index !== -1) {
                games.splice(index, 1);
                return { data: { deleted: true }, error: null };
            }

            return { data: null, error: 'Game not found' };
        },
    };
}
