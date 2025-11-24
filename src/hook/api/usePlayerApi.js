import client from "./client";

export function usePlayerAPI() {
    return {
        getPlayers: async (pin) => {
            try {
                const res = await client.get(`/games/${pin}/players`);
                return { data: res.data, error: null };
            } catch (e) {
                const serverMessage =
                    e.response?.data?.message ||
                    e.response?.data?.error ||
                    e.message;
                return { data: null, error: serverMessage };
            }
        },
        addPlayer: async (gamePin, payload) => {
            try {
                const res = await client.post(`/games/${gamePin}/players`, payload);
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
        updatePlayer: async (gamePin, playerId, payload) => {
            try {
                const res = await client.put(`/games/${gamePin}/players/${playerId}`, payload);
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
        deletePlayer: async (uuid) => {
            console.log('API DELETE /players/' + uuid);
            try {
                const res = await client.delete(`/players/${uuid}`);
                return { data: res.data, error: null };
            } catch (e) {
                const serverMessage =
                    e.response?.data?.message ||
                    e.response?.data?.error ||
                    e.message;
                return { data: null, error: serverMessage };
            }
        },
    };
}
