import client from "./client";

export function useTurnAPI() {
    return {
        getTurns: async (gameId) => {
            try {
                const res = await client.get(`/games/${gameId}/turns`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        addTurn: async (gameId, payload) => {
            try {
                const res = await client.post(`/games/${gameId}/turns`, payload);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteTurn: async (id) => {
            try {
                const res = await client.delete(`/turns/${id}`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}
