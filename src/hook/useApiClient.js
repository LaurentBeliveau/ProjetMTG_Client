import { useAuthMock } from './mock/useAuthMock';
import { useDeckMock } from './mock/useDeckMock';
import { useGameMock } from './mock/useGameMock';
import { usePlayerMock } from './mock/usePlayerMock';
import { useTurnMock } from './mock/useTurnMock';
import { useGameStatMock } from './mock/useGameStatMock';
import { useColorMock } from './mock/useColorMock';
import { useFriendMock } from './mock/useFriendMock';
import { useUserMock } from "./mock/useUserMock";
import { useArchidektMock} from "./mock/useArchidektMock";

import { useAuthAPI } from "./api/useAuthApi";
import { useDeckAPI } from "./api/useDeckApi";
import { useGameAPI } from "./api/useGameApi";
import { usePlayerAPI } from "./api/usePlayerApi";
import { useTurnAPI } from "./api/useTurnApi";
import { useGameStatAPI } from "./api/useGameStatApi";
import { useColorAPI } from "./api/useColorApi";
import { useFriendAPI } from "./api/useFriendApi";
import { useUserAPI } from "./api/useUserApi";
import { useArchidektApi } from "./useArchidektApi";

const isMock = process.env.EXPO_PUBLIC_USE_MOCK === 'true';
console.log('USE_MOCK', process.env.EXPO_PUBLIC_USE_MOCK)

export function useApiClient() {
    const authMock = useAuthMock();
    const deckMock = useDeckMock();
    const gameMock = useGameMock();
    const playerMock = usePlayerMock();
    const turnMock = useTurnMock();
    const gameStatMock = useGameStatMock();
    const colorMock = useColorMock();
    const friendMock = useFriendMock();
    const userMock = useUserMock();
    const archidecktMock = useArchidektMock();

    const authAPI = useAuthAPI();
    const deckAPI = useDeckAPI();
    const gameAPI = useGameAPI();
    const playerAPI = usePlayerAPI();
    const turnAPI = useTurnAPI();
    const gameStatAPI = useGameStatAPI();
    const colorAPI = useColorAPI();
    const friendAPI = useFriendAPI();
    const userAPI = useUserAPI();
    const archidektApi = useArchidektApi();

    return {
        auth: isMock ? authMock : authAPI,
        deck: isMock ? deckMock : deckAPI,
        game: isMock ? gameMock : gameAPI,
        player: isMock ? playerMock : playerAPI,
        turn: isMock ? turnMock : turnAPI,
        gameStat: isMock ? gameStatMock : gameStatAPI,
        archidekt: isMock ? archidecktMock : archidektApi,
        color: isMock ? colorMock : colorAPI,
        friend: isMock ? friendMock : friendAPI,
        userMock: userMock,
        user: isMock ? userMock : userAPI,
        userApi: isMock ? userMock : userAPI,
    };
}