import {
    Navigate,
    Outlet,
} from "react-router-dom";

import { PageLoader } from "../components/common/PageLoader";
import { useAuth } from "../hooks/useAuth";

export function PublicOnlyRoute() {
    const {
        isAuthenticated,
        isLoading,
    } = useAuth();

    if (isLoading) {
        return <PageLoader />;
    }

    if (isAuthenticated) {
        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );
    }

    return <Outlet />;
}
