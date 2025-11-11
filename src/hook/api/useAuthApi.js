import axios from 'axios';

export function useAuthAPI() {
    const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

    return {
        login: async (email, password) => {
            try {
                const res = await axios.post(`${baseUrl}/login`, { email, password });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        register: async (username, email, password) => {
            try {
                const res = await axios.post(`${baseUrl}/register`, { username, email, password, password_confirmation: password });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        logout: async () => ({ data: { success: true }, error: null }),
    };
}