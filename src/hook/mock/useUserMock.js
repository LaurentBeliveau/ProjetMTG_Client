export function useUserMock() {
    return {
        getUsers: () => [
            { uuid: '1', username: 'Laurent', email: 'laurent@example.com' },
            { uuid: '2', username: 'Logan', email: 'logan@example.com' },
        ],
        getUserDetail: (uuid) => ({
            uuid,
            info: { username: 'Laurent', email: 'laurent@example.com' },
            stats: { game_played: 10, win: 6, lose: 4, win_rate: 0.6, time_per_turn: 5 },
        }),
        updateUser: (uuid, data) => ({ uuid, ...data }),
        deleteUser: (uuid) => ({ deleted: true }),
    };
}