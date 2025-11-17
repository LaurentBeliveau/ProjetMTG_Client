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
        createGame: async (payload) => {
            try {
                const res = await client.post(`/games`, {payload});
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
        finishGame: async (id, winner_id) => {
            try {
                const res = await client.post(`/games/${id}/finish`, {winner_id});
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        }
    };
}
