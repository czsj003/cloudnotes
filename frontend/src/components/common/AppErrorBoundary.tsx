import {
    Component,
    type ErrorInfo,
    type ReactNode,
} from "react";
import {
    AlertTriangle,
    RefreshCw,
} from "lucide-react";

interface AppErrorBoundaryProps {
    children: ReactNode;
}

interface AppErrorBoundaryState {
    hasError: boolean;
}

export class AppErrorBoundary extends Component<
    AppErrorBoundaryProps,
    AppErrorBoundaryState
> {
    public state:
        AppErrorBoundaryState = {
            hasError: false,
        };

    public static getDerivedStateFromError():
        AppErrorBoundaryState {
        return {
            hasError: true,
        };
    }

    public componentDidCatch(
        error: Error,
        errorInfo: ErrorInfo,
    ): void {
        console.error(
            "Unhandled React error:",
            error,
            errorInfo,
        );
    }

    private handleReload = (): void => {
        window.location.reload();
    };

    public render(): ReactNode {
        if (
            this.state.hasError
        ) {
            return (
                <main className="fatal-error-page">
                    <div className="fatal-error-card">
                        <div className="fatal-error-icon">
                            <AlertTriangle
                                size={34}
                                aria-hidden="true"
                            />
                        </div>

                        <p className="eyebrow">
                            Application error
                        </p>

                        <h1>
                            Something went wrong
                        </h1>

                        <p>
                            Cloud Notes could
                            not display this
                            page. Reload the
                            application and try
                            again.
                        </p>

                        <button
                            className="primary-button"
                            type="button"
                            onClick={
                                this
                                    .handleReload
                            }
                        >
                            <RefreshCw
                                size={18}
                                aria-hidden="true"
                            />

                            Reload application
                        </button>
                    </div>
                </main>
            );
        }

        return this.props.children;
    }
}