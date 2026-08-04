export interface User {
    id: string;
    name: string;
    email: string;
    storageLimitBytes: number;
    createdAt: string;
    updatedAt: string;
}

export interface AuthResult {
    user: User;
    token: string;
}

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface ApiSuccessResponse<T> {
    success: true;
    message: string;
    data: T;
}

export interface ApiErrorResponse {
    success: false;
    message: string;
    details?: Array<{
        field: string;
        message: string;
    }>;
}