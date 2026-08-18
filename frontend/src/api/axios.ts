import axios from "axios";

import {
    getAccessToken,
    removeAccessToken,
} from "../utils/tokenStorage";
import { showToast } from "../utils/toast";

export const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ??
        "http://localhost:5000/api",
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

            showToast({
                message:
                    "Your session expired. Please log in again.",
                variant: "error",
                duration: 6_000,
            });

            window.dispatchEvent(
                new CustomEvent("auth:unauthorized"),
            );
        }

        return Promise.reject(error);
    },
);
