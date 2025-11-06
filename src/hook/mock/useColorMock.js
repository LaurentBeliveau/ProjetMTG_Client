export function useColorMock() {
    return {
        getColors: async () => ({
            data: [
                { id: 1, name: 'Red', hexadecimal: '#FF0000' },
                { id: 2, name: 'Blue', hexadecimal: '#0000FF' },
            ],
            error: null,
        }),
    };
}