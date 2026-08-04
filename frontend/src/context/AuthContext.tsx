import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import {
    getCurrentUserRequest,
    loginRequest,
    registerRequest,
} from "../api/authApi";
import type {
    LoginPayload,
    RegisterPayload,
    User,
} from "../types/auth";
import {
    getAccessToken,
    removeAccessToken,
    setAccessToken,
} from "../utils/tokenStorage";
import {
    AuthContext,
    type AuthContextValue,
} from "./authContextValue";

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({
    children,
}: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const logout = useCallback(() => {
        removeAccessToken();
        setUser(null);
    }, []);

    useEffect(() => {
        const restoreSession = async () => {
            const token = getAccessToken();

            if (!token) {
                setIsLoading(false);
                return;
            }

            try {
                const currentUser =
                    await getCurrentUserRequest();

                setUser(currentUser);
            } catch {
                removeAccessToken();
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };

        void restoreSession();
    }, []);

    useEffect(() => {
        const handleUnauthorized = () => {
            setUser(null);
        };

        window.addEventListener(
            "auth:unauthorized",
            handleUnauthorized,
        );

        return () => {
            window.removeEventListener(
                "auth:unauthorized",
                handleUnauthorized,
            );
        };
    }, []);

    const login = useCallback(
        async (payload: LoginPayload) => {
            const result = await loginRequest(payload);

            setAccessToken(result.token);
            setUser(result.user);
        },
        [],
    );

    const register = useCallback(
        async (payload: RegisterPayload) => {
            const result = await registerRequest(payload);

            setAccessToken(result.token);
            setUser(result.user);
        },
        [],
    );

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            isAuthenticated: user !== null,
            isLoading,
            login,
            register,
            logout,
        }),
        [
            user,
            isLoading,
            login,
            register,
            logout,
        ],
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
