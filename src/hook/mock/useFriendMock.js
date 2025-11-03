export function useFriendMock() {
    return {
        getFriends: async () => ({
            data: [
                { uuid: '1', username: 'Laurent', email: 'laurent@example.com' },
                { uuid: '2', username: 'Logan', email: 'logan@example.com' },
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