import client from "./client";

export function useUserAPI() {
    return {
        getUsers: async () => {
            try {
                const res = await client.get(`/users`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        }
    };
}
