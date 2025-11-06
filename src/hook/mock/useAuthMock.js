export function useAuthMock() {
    return {
        login: async (email, password) => ({
            data: { uuid: '123', username: 'Laurent', email },
            error: null,
        }),
        register: async (username, email, password) => ({
            data: { uuid: '456', username, email },
            error: null,
        }),
        logout: async () => ({ data: { success: true }, error: null }),
    };
}