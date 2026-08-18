import {
    FileText,
    FolderLock,
    HardDrive,
    LayoutDashboard,
    LogOut,
} from "lucide-react";
import {
    NavLink,
    Outlet,
} from "react-router-dom";

import {
    useAuth,
} from "../../hooks/useAuth";
import { showToast } from "../../utils/toast";

export function AppLayout() {
    const {
        user,
        logout,
    } = useAuth();

    const handleLogout = () => {
        logout();

        showToast({
            message: "You have been logged out.",
            variant: "info",
        });
    };

    return (
        <div className="app-shell">
            <a className="skip-link" href="#main-content">
                Skip to main content
            </a>

            <aside className="sidebar">
                <div className="sidebar-brand">
                    <FolderLock
                        aria-hidden="true"
                    />

                    <span>
                        Cloud Notes
                    </span>
                </div>

                <nav
                    className="sidebar-nav"
                    aria-label="Primary navigation"
                >
                    <NavLink to="/dashboard">
                        <LayoutDashboard
                            size={19}
                            aria-hidden="true"
                        />
                        Dashboard
                    </NavLink>

                    <NavLink to="/notes">
                        <FileText
                            size={19}
                            aria-hidden="true"
                        />
                        Notes
                    </NavLink>

                    <NavLink to="/files">
                        <HardDrive
                            size={19}
                            aria-hidden="true"
                        />
                        File Vault
                    </NavLink>
                </nav>

                <div className="sidebar-user">
                    <div>
                        <strong>
                            {user?.name}
                        </strong>

                        <span>
                            {user?.email}
                        </span>
                    </div>

                    <button
                        type="button"
                        aria-label="Log out"
                        onClick={handleLogout}
                    >
                        <LogOut
                            size={18}
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </aside>

            <div
                id="main-content"
                className="app-content"
                tabIndex={-1}
            >
                <Outlet />
            </div>
        </div>
    );
}
