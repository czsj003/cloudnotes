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

export function AppLayout() {
    const {
        user,
        logout,
    } = useAuth();

    return (
        <div className="app-shell">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <FolderLock
                        aria-hidden="true"
                    />

                    <span>
                        Cloud Notes
                    </span>
                </div>

                <nav className="sidebar-nav">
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
                        onClick={logout}
                    >
                        <LogOut
                            size={18}
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </aside>

            <div className="app-content">
                <Outlet />
            </div>
        </div>
    );
}