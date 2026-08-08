import { useAuth } from "../hooks/useAuth";

export function DashboardPage() {
    const { user } = useAuth();

    return (
        <main className="workspace-page">
            <header className="page-header">
                <div>
                    <p className="eyebrow">
                        Cloud Notes
                    </p>

                    <h1>Welcome, {user?.name}</h1>

                    <p>
                        Your personal cloud workspace is ready.
                    </p>
                </div>
            </header>

            <section className="welcome-card">
                <h2>Your workspace</h2>

                <p>
                    Notes are now available. File Vault and
                    storage statistics will be added next.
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