import client from "./client";

export function useAuthAPI() {
    return {
        login: async (identification, password) => {
            try {
                const res = await client.post(`/login`, { identification, password });
                return { data: res.data, error: null };
            } catch (e) {
                const serverMessage =
                    e.response?.data?.message ||
                    e.response?.data?.error ||
                    e.message;
                return { data: null, error: serverMessage };
            }
        },
        register: async (username, email, password) => {
            try {
                const res = await client.post(`/register`, { username, email, password, password_confirmation: password });
                return { data: res.data, error: null };
            } catch (e) {
                const validation = e.response?.data;
                const firstValidationMessage = validation?.errors
                    ? Object.values(validation.errors)[0]?.[0]
                    : null;
                const serverMessage =
                    firstValidationMessage ||
                    validation?.message ||
                    validation?.error ||
                    e.message;
                return { data: null, error: serverMessage };
            }
        },
        logout: async () => ({ data: { success: true }, error: null }),
    };
}
