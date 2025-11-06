export function useFriendMock() {
    return {
        getFriends: async () => ({
            data: [
                { id: '1', uuid: '1', username: 'Laurent', email: 'laurent@example.com', is_private: true },
                { id: '2', uuid: '2', username: 'Logan', email: 'logan@example.com', is_private: false },
                { id: '3', uuid: '3', username: 'Maxim', email: 'maxim@example.com', is_private: false },
                { id: '4', uuid: '4', username: 'Alice', email: 'alice@example.com', is_private: true },
                { id: '5', uuid: '5', username: 'Chloé', email: 'chloe@example.com', is_private: true },
                { id: '6', uuid: '6', username: 'David', email: 'david@example.com', is_private: false },
            ],
            error: null,
        }),
        addFriend: async (user_uuid_1, user_uuid_2) => ({
            data: { id: 1, user_uuid_1, user_uuid_2 },
            error: null,
        }),
        deleteFriend: async (id) => ({ data: { deleted: true }, error: null }),
    };
}
