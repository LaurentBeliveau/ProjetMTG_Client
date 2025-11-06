import axios from 'axios';

export function useTurnAPI() {
    const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
    const headers = { Authorization: `Bearer ${process.env.EXPO_PUBLIC_TOKEN}` };

    return {
        getTurns: async (gameId) => {
            try {
                const res = await axios.get(`${baseUrl}/games/${gameId}/turns`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        addTurn: async (gameId, payload) => {
            try {
                const res = await axios.post(`${baseUrl}/games/${gameId}/turns`, payload, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteTurn: async (id) => {
            try {
                const res = await axios.delete(`${baseUrl}/turns/${id}`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}