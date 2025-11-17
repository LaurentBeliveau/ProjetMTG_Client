import client from "./api/client";

export function useArchidektApi() {
    return {
        importFromArchidekt: async ({ username, value }) => {
            try {
                const res = await client.post(`/import-archidekt`, { username, value });
                return { data: res.data, error: null };
            } catch (e) {
                console.error("Erreur API import-archidekt:", e);
                return {
                    data: null,
                    error: e.response?.data || e.message || "Erreur inconnue"
                };
            }
        }
    };
}