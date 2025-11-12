import client from "./client";

export function useColorAPI() {
    return {
        getColors: async () => {
            try {
                const res = await client.get(`/colors`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}
