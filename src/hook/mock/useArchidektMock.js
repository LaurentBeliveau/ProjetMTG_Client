import { useDeckMock } from "./useDeckMock";

export function useArchidektMock() {
    const deckMock = useDeckMock();

    const importFromArchidekt = async ({ value }) => {
        console.log("MOCK IMPORT ARCHIDEKT:", value);

        await new Promise(res => setTimeout(res, 300));

        if (!value || value.trim() === "") {
            return { data: null, error: "No value provided" };
        }

        const payload = {
            name: `Imported from Archidekt: ${value}`,
            price: Number((Math.random() * 50 + 10).toFixed(2)),
            salt: Math.floor(Math.random() * 5),
            colors_id: [1, 2, 3].filter(() => Math.random() > 0.4),
        };

        const result = await deckMock.createDeck(payload);

        return result;
    };

    return {
        importFromArchidekt,
    };
}