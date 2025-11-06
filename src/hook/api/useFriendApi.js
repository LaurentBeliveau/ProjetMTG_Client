import axios from 'axios';

export function useFriendAPI() {
    const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
    const headers = { Authorization: `Bearer ${process.env.EXPO_PUBLIC_TOKEN}` };

    return {
        getFriends: async () => {
            try {
                const res = await axios.get(`${baseUrl}/friends`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        addFriend: async (user_uuid_1, user_uuid_2) => {
            try {
                const res = await axios.post(`${baseUrl}/friends`, { user_uuid_1, user_uuid_2 }, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteFriend: async (id) => {
            try {
                const res = await axios.delete(`${baseUrl}/friends/${id}`, { headers });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}