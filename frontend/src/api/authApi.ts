import { api } from "./axios";

import type {
    ApiSuccessResponse,
    AuthResult,
    LoginPayload,
    RegisterPayload,
    User,
} from "../types/auth";
import { showToast } from "../utils/toast";

export async function registerRequest(
    payload: RegisterPayload,
): Promise<AuthResult> {
    const response = await api.post<
        ApiSuccessResponse<AuthResult>
    >("/auth/register", payload);

    showToast({
        message: "Your account was created successfully.",
    });

    return response.data.data;
}

export async function loginRequest(
    payload: LoginPayload,
): Promise<AuthResult> {
    const response = await api.post<
        ApiSuccessResponse<AuthResult>
    >("/auth/login", payload);

    showToast({
        message: "Welcome back to Cloud Notes.",
    });

    return response.data.data;
}

export async function getCurrentUserRequest(): Promise<User> {
    const response = await api.get<
        ApiSuccessResponse<{ user: User }>
    >("/auth/me");

    return response.data.data.user;
}
