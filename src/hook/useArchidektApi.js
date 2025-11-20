import client from "./api/client";

export function useArchidektApi() {
    return {
        getUserDecks: async ({ username }) => {
            try {
                const response = await client.post('/import-archidekt', { username });
                console.log("Réponse API Laravel:", response.data);
                return { data: response.data, error: null };
            } catch (err) {
                console.error("Erreur lors de la récupération des decks:", err);
                return { data: null, error: err.message };
            }
        }
    };
}
