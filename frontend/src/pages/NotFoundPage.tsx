import { Link } from "react-router-dom";

export function NotFoundPage() {
    return (
        <main className="not-found-page">
            <p className="eyebrow">404</p>
            <h1>Page not found</h1>
            <p>
                The page you requested does not exist.
            </p>

            <Link
                className="primary-button link-button"
                to="/"
            >
                Return home
            </Link>
        </main>
    );
}