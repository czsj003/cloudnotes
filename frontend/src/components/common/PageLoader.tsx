export function PageLoader() {
    return (
        <div
            className="page-loader"
            role="status"
            aria-live="polite"
        >
            <div className="spinner" />
            <p>Loading your workspace...</p>
        </div>
    );
}