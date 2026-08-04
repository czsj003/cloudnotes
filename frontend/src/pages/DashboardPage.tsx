import { LogOut } from "lucide-react";

import { useAuth } from "../hooks/useAuth";

export function DashboardPage() {
    const { user, logout } = useAuth();

    return (
        <main className="dashboard-placeholder">
            <header className="dashboard-header">
                <div>
                    <p className="eyebrow">
                        Cloud Notes
                    </p>

                    <h1>
                        Welcome, {user?.name}
                    </h1>

                    <p>
                        Your personal cloud workspace is ready.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    onClick={logout}
                >
                    <LogOut size={18} aria-hidden="true" />
                    Log out
                </button>
            </header>

            <section className="welcome-card">
                <h2>Authentication complete</h2>

                <p>
                    You are viewing a protected page. Notes,
                    files and storage statistics will be added
                    during the next development stages.
                </p>

                <dl>
                    <div>
                        <dt>Name</dt>
                        <dd>{user?.name}</dd>
                    </div>

                    <div>
                        <dt>Email</dt>
                        <dd>{user?.email}</dd>
                    </div>

                    <div>
                        <dt>Storage limit</dt>
                        <dd>
                            {Math.round(
                                (user?.storageLimitBytes ?? 0) /
                                1024 /
                                1024,
                            )}{" "}
                            MB
                        </dd>
                    </div>
                </dl>
            </section>
        </main>
    );
}
