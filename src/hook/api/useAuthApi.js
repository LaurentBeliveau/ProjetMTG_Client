import client from "./client";

export function useAuthAPI() {
    return {
        login: async (identification, password) => {
            try {
                const res = await client.post(`/login`, { identification, password });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        register: async (username, email, password) => {
            try {
                const res = await client.post(`/register`, { username, email, password, password_confirmation: password });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        logout: async () => ({ data: { success: true }, error: null }),
    };
}
