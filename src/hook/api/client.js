import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { notifyUnauthorized } from "../../context/authEvents";

const api = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost",
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

const PUBLIC_ENDPOINTS = ["/login", "/register", "/logout"];
const STATIC_TOKEN =
    process.env.EXPO_PUBLIC_STATIC_API_TOKEN?.trim() || null;

api.interceptors.request.use(
    async (config) => {
        const isPublic = PUBLIC_ENDPOINTS.some((url) =>
            config.url?.includes(url)
        );

        if (!isPublic) {
            let token = await AsyncStorage.getItem("@token");
            if (!token && STATIC_TOKEN) {
                token = STATIC_TOKEN;
            }
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const requestUrl = error.config?.url || "";
        const isPublic = PUBLIC_ENDPOINTS.some((url) =>
            requestUrl.includes(url)
        );

        if (error.response?.status === 401 && !isPublic) {
            console.warn("Token invalide ou expiré — déconnexion nécessaire");
            notifyUnauthorized();
        }
        return Promise.reject(error);
    }
);

export default api;
