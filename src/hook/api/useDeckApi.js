import axios from 'axios';

export function useDeckAPI() {
    const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

    return {
        getDecks: async () => {
            try {
                const res = await axios.get(`${baseUrl}/decks`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        createDeck: async (data) => {
            try {
                const res = await axios.post(`${baseUrl}/decks`, data);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        updateDeck: async (id, data) => {
            try {
                const res = await axios.patch(`${baseUrl}/decks/${id}`, data);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteDeck: async (id) => {
            try {
                const res = await axios.delete(`${baseUrl}/decks/${id}`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}