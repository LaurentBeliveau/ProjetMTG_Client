import client from "./client";

export function useGameAPI() {
    return {
        getGames: async () => {
            try {
                const res = await client.get(`/games`);
                return { data: res.data, error: null };
            } catch (e) {
                const serverMessage =
                    e.response?.data?.message ||
                    e.response?.data?.error ||
                    e.message;
                return { data: null, error: serverMessage };
            }
        },
        createGame: async (payload) => {
            try {
                const res = await client.post(`/games`, payload || {});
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
