import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { initI18n } from "./lib/i18n";
import "./globals.css";
import "@fontsource-variable/figtree";
import "@fontsource-variable/plus-jakarta-sans";

// Guiddini is a light-only brand (white + orange), matching
// `Uniwind.setTheme("light")` in the native app. Pinned here rather than left
// to the system so a phone in dark mode still gets the brand.
document.documentElement.classList.add("light");

const queryClient = new QueryClient({
    defaultOptions: {
        queries: { retry: 1, staleTime: 60_000 },
    },
});

// i18n has to resolve before the first render: every screen calls `t()` on
// mount, and a render against an uninitialised i18next flashes raw keys.
initI18n().then(() => {
    ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
        <React.StrictMode>
            <ErrorBoundary>
                {/* HashRouter, not BrowserRouter: Capacitor serves the app off
                    capacitor://localhost with no server to rewrite deep paths,
                    so a reload on /explore would 404 under history routing. */}
                <HashRouter>
                    <QueryClientProvider client={queryClient}>
                        <App />
                    </QueryClientProvider>
                </HashRouter>
            </ErrorBoundary>
        </React.StrictMode>,
    );
});
