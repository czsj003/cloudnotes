import { Cloud, FileText, ShieldCheck } from "lucide-react";
import { Outlet } from "react-router-dom";

export function AuthLayout() {
    return (
        <main className="auth-layout">
            <section className="auth-intro">
                <div className="brand">
                    <Cloud aria-hidden="true" />
                    <span>Cloud Notes</span>
                </div>

                <div>
                    <p className="eyebrow">
                        Your private cloud workspace
                    </p>

                    <h1>
                        Notes and files, organized in one secure place.
                    </h1>

                    <p className="auth-description">
                        Capture ideas, organize documents and access
                        your personal workspace from anywhere.
                    </p>
                </div>

                <div className="auth-features">
                    <div>
                        <FileText aria-hidden="true" />
                        <span>Organized notes and files</span>
                    </div>

                    <div>
                        <ShieldCheck aria-hidden="true" />
                        <span>Private user-level access</span>
                    </div>
                </div>
            </section>

            <section className="auth-panel">
                <Outlet />
            </section>
        </main>
    );
}