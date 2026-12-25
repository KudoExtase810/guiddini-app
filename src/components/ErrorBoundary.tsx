import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
    children: ReactNode;
}

interface State {
    error: Error | null;
}

/**
 * Last line of defence around the whole app.
 *
 * A thrown render error in a browser tab leaves the user with a blank page and
 * a reachable address bar; in a Capacitor WebView it leaves them with a blank
 * app and no way out at all. This gives them a reload button.
 *
 * Copy here is deliberately hardcoded English: i18n itself is one of the
 * things that can fail, and a fallback that calls `t()` can throw again.
 */
export class ErrorBoundary extends Component<Props, State> {
    state: State = { error: null };

    static getDerivedStateFromError(error: Error): State {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo): void {
        console.error("Unhandled render error", error, info.componentStack);
    }

    render() {
        const { error } = this.state;
        if (!error) return this.props.children;

        return (
            <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-8 text-center">
                <h1 className="text-xl font-bold">Something went wrong</h1>
                <p className="text-sm text-muted-foreground">
                    Guiddini hit an unexpected error. Reloading usually clears
                    it.
                </p>
                {import.meta.env.DEV ? (
                    <pre className="max-h-40 w-full overflow-auto rounded-2xl bg-muted p-3 text-start text-xs">
                        {error.stack ?? error.message}
                    </pre>
                ) : null}
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="h-11 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
                >
                    Reload
                </button>
            </div>
        );
    }
}
