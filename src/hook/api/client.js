// src/api/client.js
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const api = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost",
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

const PUBLIC_ENDPOINTS = ["/login", "/register", "/logout"];

api.interceptors.request.use(
    async (config) => {
        const isPublic = PUBLIC_ENDPOINTS.some((url) =>
            config.url.includes(url)
        );

        if (!isPublic) {
            const token = await AsyncStorage.getItem("@token");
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
        if (error.response?.status === 401) {
            console.warn("Token invalide ou expiré — déconnexion nécessaire");
        }
        return Promise.reject(error);
    }
);

export default api;
