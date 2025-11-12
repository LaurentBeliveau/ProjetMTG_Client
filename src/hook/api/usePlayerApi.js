import client from "./client";

export function usePlayerAPI() {
    return {
        getPlayers: async (gameId) => {
            try {
                const res = await client.get(`/games/${gameId}/players`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        addPlayer: async (gameId, payload) => {
            try {
                const res = await client.post(`/games/${gameId}/players`, payload);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deletePlayer: async (id) => {
            try {
                const res = await client.delete(`/players/${id}`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}
