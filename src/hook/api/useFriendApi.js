import client from "./client";

export function useFriendAPI() {
    return {
        getFriends: async () => {
            try {
                const res = await client.get(`/friends`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        addFriend: async (user_uuid_1, user_uuid_2) => {
            try {
                const res = await client.post(`/friends`, { user_uuid_1, user_uuid_2 });
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
        deleteFriend: async (id) => {
            try {
                const res = await client.delete(`/friends/${id}`);
                return { data: res.data, error: null };
            } catch (e) {
                return { data: null, error: e.message };
            }
        },
    };
}
