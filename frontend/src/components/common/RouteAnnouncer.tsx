import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";

function getPageTitle(pathname: string): string {
    if (pathname.startsWith("/notes/")) {
        return "Note Details";
    }

    if (pathname === "/notes") {
        return "Notes";
    }

    if (pathname.startsWith("/files/")) {
        return "File Details";
    }

    if (pathname === "/files") {
        return "File Vault";
    }

    if (pathname === "/dashboard" || pathname === "/") {
        return "Dashboard";
    }

    if (pathname === "/login") {
        return "Log In";
    }

    if (pathname === "/register") {
        return "Register";
    }

    return "Page Not Found";
}

export function RouteAnnouncer() {
    const { pathname } = useLocation();

    const pageTitle = useMemo(
        () => getPageTitle(pathname),
        [pathname],
    );

    useEffect(() => {
        document.title = `${pageTitle} | Cloud Notes`;

        const mainContent =
            document.getElementById("main-content");

        if (mainContent) {
            window.requestAnimationFrame(() => {
                mainContent.focus();
            });
        }
    }, [pathname, pageTitle]);

    return (
        <span
            className="screen-reader-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
        >
            {pageTitle}
        </span>
    );
}
