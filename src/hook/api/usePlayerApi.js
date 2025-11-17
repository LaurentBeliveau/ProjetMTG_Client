import client from "./client";

export function usePlayerAPI() {
    return {
        getPlayers: async (gameId) => {
            try {
                const res = await client.get(`/games/${gameId}/players`);
                return { data: res.data, error: null };
            } catch (e) {
                const serverMessage =
                    e.response?.data?.message ||
                    e.response?.data?.error ||
                    e.message;
                return { data: null, error: serverMessage };
            }
        },
        addPlayer: async (gameId, payload) => {
            try {
                const res = await client.post(`/games/${gameId}/players`, payload);
                return { data: res.data, error: null };
            } catch (e) {
                const validation = e.response?.data;
                const firstValidationMessage = validation?.errors
                    ? Object.values(validation.errors)[0]?.[0]
                    : null;
                const serverMessage =
                    firstValidationMessage ||
                    validation?.message ||
                    validation?.error ||
                    e.message;
                return { data: null, error: serverMessage };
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
