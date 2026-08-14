import {
    FileText,
    HardDrive,
} from "lucide-react";
import {
    Link,
} from "react-router-dom";

import {
    useAuth,
} from "../hooks/useAuth";

export function DashboardPage() {
    const {
        user,
    } = useAuth();

    return (
        <main className="workspace-page">
            <header className="page-header">
                <div>
                    <p className="eyebrow">
                        Cloud Notes
                    </p>

                    <h1>
                        Welcome,{" "}
                        {user?.name}
                    </h1>

                    <p>
                        Your personal cloud
                        workspace is ready.
                    </p>
                </div>
            </header>

            <div className="dashboard-feature-grid">
                <Link
                    className="dashboard-feature-card"
                    to="/notes"
                >
                    <FileText
                        size={30}
                        aria-hidden="true"
                    />

                    <div>
                        <h2>Notes</h2>

                        <p>
                            Create, edit,
                            search and organize
                            your private notes.
                        </p>
                    </div>
                </Link>

                <Link
                    className="dashboard-feature-card"
                    to="/files"
                >
                    <HardDrive
                        size={30}
                        aria-hidden="true"
                    />

                    <div>
                        <h2>
                            File Vault
                        </h2>

                        <p>
                            Securely upload,
                            organize, download
                            and delete private
                            S3 files.
                        </p>
                    </div>
                </Link>
            </div>

            <section className="welcome-card">
                <h2>
                    Account information
                </h2>

                <dl>
                    <div>
                        <dt>Name</dt>
                        <dd>
                            {user?.name}
                        </dd>
                    </div>

                    <div>
                        <dt>Email</dt>
                        <dd>
                            {user?.email}
                        </dd>
                    </div>

                    <div>
                        <dt>
                            Storage limit
                        </dt>

                        <dd>
                            {Math.round(
                                (
                                    user
                                        ?.storageLimitBytes ??
                                    0
                                ) /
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