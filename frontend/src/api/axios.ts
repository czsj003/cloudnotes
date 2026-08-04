import axios from "axios";

import {
    getAccessToken,
    removeAccessToken,
} from "../utils/tokenStorage";

export const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ??
        "http://localhost:5000/api",
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 10_000,
});

api.interceptors.request.use((config) => {
    const token = getAccessToken();

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (
            axios.isAxiosError(error) &&
            error.response?.status === 401 &&
            getAccessToken()
        ) {
            removeAccessToken();

            window.dispatchEvent(
                new CustomEvent("auth:unauthorized"),
            );
        }

        return Promise.reject(error);
    },
);