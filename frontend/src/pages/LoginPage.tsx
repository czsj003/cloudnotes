import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
    Link,
    useLocation,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import {
    loginFormSchema,
    type LoginFormValues,
} from "./authSchemas";

interface RedirectState {
    from?: {
        pathname?: string;
    };
}

export function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [apiError, setApiError] = useState<string | null>(
        null,
    );

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginFormSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (
        values: LoginFormValues,
    ) => {
        setApiError(null);

        try {
            await login(values);

            const redirectState =
                location.state as RedirectState | null;

            const destination =
                redirectState?.from?.pathname ??
                "/dashboard";

            navigate(destination, {
                replace: true,
            });
        } catch (error) {
            setApiError(
                getApiErrorMessage(
                    error,
                    "Unable to log in",
                ),
            );
        }
    };

    return (
        <div className="auth-card">
            <div className="auth-card-header">
                <p className="eyebrow">Welcome back</p>
                <h2>Log in to your workspace</h2>
                <p>
                    Enter your account details to continue.
                </p>
            </div>

            {apiError && (
                <div
                    className="form-alert"
                    role="alert"
                >
                    {apiError}
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <div className="form-field">
                    <label htmlFor="email">Email</label>

                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        {...register("email")}
                    />

                    {errors.email && (
                        <p className="field-error">
                            {errors.email.message}
                        </p>
                    )}
                </div>

                <div className="form-field">
                    <label htmlFor="password">
                        Password
                    </label>

                    <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        aria-invalid={Boolean(errors.password)}
                        {...register("password")}
                    />

                    {errors.password && (
                        <p className="field-error">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                <button
                    className="primary-button"
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? "Logging in..."
                        : "Log in"}
                </button>
            </form>

            <p className="auth-switch">
                Don&apos;t have an account?{" "}
                <Link to="/register">
                    Create one
                </Link>
            </p>
        </div>
    );
}
