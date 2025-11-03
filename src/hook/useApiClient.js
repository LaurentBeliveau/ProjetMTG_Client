import { useAuthMock } from './mock/useAuthMock';
import { useDeckMock } from './mock/useDeckMock';
import { useGameMock } from './mock/useGameMock';
import { usePlayerMock } from './mock/usePlayerMock';
import { useTurnMock } from './mock/useTurnMock';
import { useGameStatMock } from './mock/useGameStatMock';
import { useColorMock } from './mock/useColorMock';
import { useFriendMock } from './mock/useFriendMock';

import { useAuthAPI} from "./api/useAuthApi";
import { useDeckAPI} from "./api/useDeckApi";
import { useGameAPI} from "./api/useGameApi";
import { usePlayerAPI } from "./api/usePlayerApi";
import { useTurnAPI } from "./api/useTurnApi";
import { useGameStatAPI } from "./api/useGameStatApi";
import { useColorAPI } from "./api/useColorApi";
import { useFriendAPI } from "./api/useFriendApi";

const isMock = process.env.EXPO_PUBLIC_USE_MOCK === 'true';

export function useApiClient() {
    return {
        auth: isMock ? useAuthMock() : useAuthAPI(),
        deck: isMock ? useDeckMock() : useDeckAPI(),
        game: isMock ? useGameMock() : useGameAPI(),
        player: isMock ? usePlayerMock() : usePlayerAPI(),
        turn: isMock ? useTurnMock() : useTurnAPI(),
        gameStat: isMock ? useGameStatMock() : useGameStatAPI(),
        color: isMock ? useColorMock() : useColorAPI(),
        friend: isMock ? useFriendMock() : useFriendAPI(),
    };
}