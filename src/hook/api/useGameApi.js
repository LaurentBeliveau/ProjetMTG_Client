import client from "./client";

export function useGameAPI() {
    return {
        getGames: async () => {
            try {
                const res = await client.get(`/games`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        createGame: async () => {
            try {
                const res = await client.post(`/games`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteGame: async (id) => {
            try {
                const res = await client.delete(`/games/${id}`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}
