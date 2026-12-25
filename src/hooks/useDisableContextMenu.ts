import { useEffect } from "react";

/**
 * Suppress the native right-click context menu (with its "Save image as",
 * "Reload", "View source", etc.) in production builds. Fablehush ships as
 * a Tauri / Capacitor app, so the OS-level "page" menu has no business being
 * there and just leaks devtools-shaped affordances to end users.
 *
 * Skipped in dev so we can still inspect / right-click during development.
 */
export function useDisableContextMenu() {
    useEffect(() => {
        if (import.meta.env.DEV) return;

        const handler = (event: MouseEvent) => {
            event.preventDefault();
        };

        window.addEventListener("contextmenu", handler);
        return () => window.removeEventListener("contextmenu", handler);
    }, []);
}
