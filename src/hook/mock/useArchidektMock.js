import { useDeckMock } from "./useDeckMock";

export function useArchidektMock() {
    const deckMock = useDeckMock();

    const getUserDecks = async ({ username }) => {
        console.log("MOCK IMPORT ARCHIDEKT:", username);

        await new Promise(res => setTimeout(res, 300));

        if (!username || username.trim() === "") {
            return { data: null, error: "No username provided" };
        }

        const payload = {
            name: `Imported from Archidekt: ${username}`,
            price: Number((Math.random() * 50 + 10).toFixed(2)),
            salt: Math.floor(Math.random() * 5),
            colors_id: [1, 2, 3].filter(() => Math.random() > 0.4),
        };

        const result = await deckMock.createDeck(payload);

        return { data: { success: true, ...result }, error: null };
    };

    return {
        getUserDecks,
    };
}