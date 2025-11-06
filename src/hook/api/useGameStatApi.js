import axios from 'axios';

export function useGameStatAPI() {
    const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
    const headers = { Authorization: `Bearer ${process.env.EXPO_PUBLIC_TOKEN}` };

    return {
        getGameStats: async () => {
            try {
                const res = await axios.get(`${baseUrl}/game_stats`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        addGameStat: async (payload) => {
            try {
                const res = await axios.post(`${baseUrl}/game_stats`, payload, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteGameStat: async (id) => {
            try {
                const res = await axios.delete(`${baseUrl}/game_stats/${id}`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}