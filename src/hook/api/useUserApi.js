import client from "./client";

export function useUserAPI() {
    return {
        getUserStats: async () => {
            try {
                const res = await client.get("/userstats");
                return { data: res.data, error: null };
            } catch (e) {
                console.error("Erreur API /userstats :", e.message);
                return { data: null, error: e.message };
            }
        },
        getUsers: async () => {
            try {
                const res = await client.get(`/users`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        getFriendStats: async (userId) => {
            try {
                const res = await client.get(`/users/${userId}`);
                return { data: res.data, error: null };
            } catch (e) {
                console.error(`Erreur API /users/${userId} :`, e.message);
                return { data: null, error: e.message };
            }
        }
    };
}
