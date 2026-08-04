import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
    Link,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import {
    registerFormSchema,
    type RegisterFormValues,
} from "./authSchemas";

export function RegisterPage() {
    const { register: registerAccount } = useAuth();
    const navigate = useNavigate();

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
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerFormSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (
        values: RegisterFormValues,
    ) => {
        setApiError(null);

        try {
            await registerAccount(values);

            navigate("/dashboard", {
                replace: true,
            });
        } catch (error) {
            setApiError(
                getApiErrorMessage(
                    error,
                    "Unable to create your account",
                ),
            );
        }
    };

    return (
        <div className="auth-card">
            <div className="auth-card-header">
                <p className="eyebrow">Get started</p>
                <h2>Create your workspace</h2>
                <p>
                    Start organizing your notes and files.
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
                    <label htmlFor="name">Name</label>

                    <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        aria-invalid={Boolean(errors.name)}
                        {...register("name")}
                    />

                    {errors.name && (
                        <p className="field-error">
                            {errors.name.message}
                        </p>
                    )}
                </div>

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
                        autoComplete="new-password"
                        aria-invalid={Boolean(errors.password)}
                        {...register("password")}
                    />

                    {errors.password && (
                        <p className="field-error">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                <div className="form-field">
                    <label htmlFor="confirmPassword">
                        Confirm password
                    </label>

                    <input
                        id="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        aria-invalid={Boolean(
                            errors.confirmPassword,
                        )}
                        {...register("confirmPassword")}
                    />

                    {errors.confirmPassword && (
                        <p className="field-error">
                            {errors.confirmPassword.message}
                        </p>
                    )}
                </div>

                <button
                    className="primary-button"
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? "Creating account..."
                        : "Create account"}
                </button>
            </form>

            <p className="auth-switch">
                Already have an account?{" "}
                <Link to="/login">Log in</Link>
            </p>
        </div>
    );
}
