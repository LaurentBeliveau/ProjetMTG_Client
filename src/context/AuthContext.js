import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { useApiClient } from "../hook/useApiClient";
import { subscribeToUnauthorized } from "./authEvents";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const { auth } = useApiClient();

    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        try {
            const userData = await AsyncStorage.getItem("@user");
            if (userData) {
                setUser(JSON.parse(userData));
            }
        } catch (error) {
            console.error("Error checking auth status:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = useCallback(
        async (email, password) => {
            const { data, error } = await auth.login(email, password);

            if (error) {
                return {
                    success: false,
                    error: error,
                };
            }

            const userData = {
                id: data.user.uuid,
                email: data.user.email,
                username: data.user.username,
                token: data.token,
            };

            await AsyncStorage.setItem("@user", JSON.stringify(userData));
            await AsyncStorage.setItem("@token", data.token);

            setUser(userData);
            return { success: true };
        },
        [auth]
    );

    const loginAnonymous = useCallback(async () => {
        await new Promise((resolve) => setTimeout(resolve, 500));

        const anonymousUser = {
            id: "anonymous",
            username: "Invité",
            isAnonymous: true,
        };

        await AsyncStorage.setItem("@user", JSON.stringify(anonymousUser));
        await AsyncStorage.removeItem("@token");
        setUser(anonymousUser);
        return { success: true };
    }, []);

    const logout = useCallback(async () => {
        try {
            await auth.logout();
            await AsyncStorage.removeItem("@user");
            await AsyncStorage.removeItem("@token");
            setUser(null);
        } catch (error) {
            console.error("Error logging out:", error);
        }
    }, [auth]);

    const register = useCallback(
        async (username, email, password) => {
            const { data, error } = await auth.register(username, email, password);

            if (error) {
                return {
                    success: false,
                    error: error,
                };
            }

            const userData = {
                id: data.uuid,
                email: data.email,
                username: data.username,
            };

            await AsyncStorage.setItem("@user", JSON.stringify(userData));
            await AsyncStorage.setItem("@token", data.token);
            setUser(userData);
            return { success: true };
        },
        [auth]
    );

    useEffect(() => {
        const unsubscribe = subscribeToUnauthorized(() => {
            logout();
        });
        return unsubscribe;
    }, [logout]);

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                login,
                loginAnonymous,
                logout,
                register,
                isAuthenticated: !!user,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
