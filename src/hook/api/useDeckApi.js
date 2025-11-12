import client from "./client";

export function useDeckAPI() {
    return {
        getDecks: async () => {
            try {
                const res = await client.get(`/decks`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        createDeck: async (data) => {
            try {
                const res = await client.post(`/decks`, data);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        updateDeck: async (id, data) => {
            try {
                const res = await client.patch(`/decks/${id}`, data);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteDeck: async (id) => {
            try {
                const res = await client.delete(`/decks/${id}`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}
