import client from "./client";

export function useDeckAPI() {
    return {
        getDecks: async (userId) => {
            try {
                const res = await client.get(`/users/${userId}/decks`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },

        getDeckStatistics: async (userId) => {
            if (!userId) {
                return { data: null, error: "Missing user id" };
            }

            try {
                const res = await client.get(`/users/${userId}/deck_statistics`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },

        createDeck: async (payload) => {
            try {
                const res = await client.post('/decks', payload);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },

        updateDeck: async (id, payload) => {
            try {
                const res = await client.put(`/decks/${id}`, payload);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },

        deleteDeck: async (id) => {
            try {
                await client.delete(`/decks/${id}`);
                return { data: { deleted: true }, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}
