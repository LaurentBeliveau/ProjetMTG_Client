const playersByGame = new Map();
let nextPlayerId = 100;

const DEFAULT_PLAYERS = [
    {
        id: 1,
        user_uuid: 'u-1',
        name: 'Laurent',
        deck_id: 1,
        color: '#E53935',
        life: 40,
    },
    {
        id: 2,
        user_uuid: 'u-2',
        name: 'Logan',
        deck_id: 3,
        color: '#3F7DF3',
        life: 40,
    },
    {
        id: 3,
        user_uuid: 'u-3',
        name: 'Maude',
        deck_id: 2,
        color: '#43A047',
        life: 40,
    },
    {
        id: 4,
        user_uuid: 'u-4',
        name: 'Charlie',
        deck_id: 4,
        color: '#C0C0C0',
        life: 40,
    },
    {
        id: 5,
        user_uuid: 'u-5',
        name: 'Eliott',
        deck_id: 5,
        color: '#F8F6E7',
        life: 40,
    },
];

function ensureGamePlayers(gameId) {
    const key = String(gameId ?? 'default');
    if (!playersByGame.has(key)) {
        const seeded = DEFAULT_PLAYERS.map((player, index) => ({
            ...player,
            game_id: key,
            isTurn: index === 0,
        }));
        playersByGame.set(key, seeded);
    }
    return playersByGame.get(key);
}

function createPlayer(gameId, payload) {
    const key = String(gameId ?? 'default');
    const players = ensureGamePlayers(key);
    const id = payload?.id ?? nextPlayerId++;
    const nameFromPayload = payload?.name || payload?.username;
    return {
        id,
        user_uuid: payload?.user_uuid ?? `u-${id}`,
        name: nameFromPayload ?? `Player ${players.length + 1}`,
        deck_id: payload?.deck_id ?? null,
        game_id: key,
        color: payload?.color ?? '#555555',
        life: payload?.life ?? 40,
        isTurn: false,
        anonymous: payload?.anonymous ?? false,
    };
}

export function usePlayerMock() {
    return {
        getPlayers: async (gameId) => {
            const players = ensureGamePlayers(gameId);
            return {
                data: players.map((p) => ({ ...p })),
                error: null,
            };
        },

        addPlayer: async (gameId, payload) => {
            const key = String(gameId ?? 'default');
            const players = ensureGamePlayers(key);
            const newPlayer = createPlayer(gameId, payload);
            players.push(newPlayer);
            return {
                data: { ...newPlayer },
                error: null,
            };
        },
        updatePlayer: async (gameId, playerId, payload) => {
            const key = String(gameId ?? 'default');
            const players = ensureGamePlayers(key);
            const idx = players.findIndex((p) => p.id === playerId);

            if (idx === -1) {
                return {
                    data: null,
                    error: 'Player not found',
                };
            }

            const updated = {
                ...players[idx],
                ...payload,
                name: payload?.name ?? players[idx].name,
                username: payload?.username ?? players[idx].username,
            };

            players[idx] = updated;

            return {
                data: { ...updated },
                error: null,
            };
        },

        deletePlayer: async (id) => {
            playersByGame.forEach((players, key) => {
                const index = players.findIndex((p) => p.id === id);
                if (index !== -1) {
                    players.splice(index, 1);
                    playersByGame.set(key, players);
                }
            });
            return {
                data: { deleted: true },
                error: null,
            };
        },
    };
}
