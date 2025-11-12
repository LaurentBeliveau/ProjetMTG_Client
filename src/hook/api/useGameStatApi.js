import client from "./client";

export function useGameStatAPI() {
    return {
        getGameStats: async () => {
            try {
                const res = await client.get(`/game_stats`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        addGameStat: async (payload) => {
            try {
                const res = await client.post(`/game_stats`, payload);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteGameStat: async (id) => {
            try {
                const res = await client.delete(`/game_stats/${id}`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}
