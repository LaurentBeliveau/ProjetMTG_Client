const COLOR_CATALOG = [
    { id: 1, name: 'White', hexadecimal: '#F8F6E7' },
    { id: 2, name: 'Blue', hexadecimal: '#3F7DF3' },
    { id: 3, name: 'Black', hexadecimal: '#2C2C2C' },
    { id: 4, name: 'Red', hexadecimal: '#E53935' },
    { id: 5, name: 'Green', hexadecimal: '#43A047' },
    { id: 6, name: 'Colorless', hexadecimal: '#C0C0C0' },
];

export function useColorMock() {
    return {
        getColors: async () => ({
            data: COLOR_CATALOG,
            error: null,
        }),
    };
}
