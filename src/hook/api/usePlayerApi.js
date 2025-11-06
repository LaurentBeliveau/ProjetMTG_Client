import axios from 'axios';

export function usePlayerAPI() {
    const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
    const headers = { Authorization: `Bearer ${process.env.EXPO_PUBLIC_TOKEN}` };

    return {
        getPlayers: async (gameId) => {
            try {
                const res = await axios.get(`${baseUrl}/games/${gameId}/players`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        addPlayer: async (gameId, payload) => {
            try {
                const res = await axios.post(`${baseUrl}/games/${gameId}/players`, payload, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deletePlayer: async (id) => {
            try {
                const res = await axios.delete(`${baseUrl}/players/${id}`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}