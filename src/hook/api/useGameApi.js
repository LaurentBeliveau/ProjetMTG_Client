import axios from 'axios';

export function useGameAPI() {
    const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
    const headers = { Authorization: `Bearer ${process.env.EXPO_PUBLIC_TOKEN}` };

    return {
        getGames: async () => {
            try {
                const res = await axios.get(`${baseUrl}/games`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        createGame: async () => {
            try {
                const res = await axios.post(`${baseUrl}/games`, {}, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteGame: async (id) => {
            try {
                const res = await axios.delete(`${baseUrl}/games/${id}`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}