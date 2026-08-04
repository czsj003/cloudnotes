import {
    Navigate,
    Outlet,
    useLocation,
} from "react-router-dom";

import { PageLoader } from "../components/common/PageLoader";
import { useAuth } from "../hooks/useAuth";

export function ProtectedRoute() {
    const {
        isAuthenticated,
        isLoading,
    } = useAuth();

    const location = useLocation();

    if (isLoading) {
        return <PageLoader />;
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    return <Outlet />;
}
