import { useEffect, useRef } from "react";
import { App } from "@capacitor/app";
import { usePlatform } from "./usePlatform";

/**
 * Hook to handle the hardware back button on Capacitor (Android).
 * @param onBack Callback to run when the back button is pressed.
 * @param condition Whether the handler should be active (defaults to true).
 */
export function useCapacitorBack(onBack: () => void, condition: boolean = true) {
    const platform = usePlatform();
    const isCapacitor = platform === "capacitor";

    // Kept in a ref so callers can pass an inline arrow without re-registering
    // the native listener on every render — which the modal primitives do.
    // addListener is async and its cleanup is a deferred .remove(), so churn
    // there can race and leak listeners.
    const handler = useRef(onBack);
    handler.current = onBack;

    useEffect(() => {
        if (!isCapacitor || !condition) return;

        const listener = App.addListener("backButton", () => {
            // data.canGoBack is true if there's history in the webview
            // but we usually want to interecept it for modals/drawers first.
            handler.current();
        });

        return () => {
            listener.then((l) => l.remove());
        };
    }, [isCapacitor, condition]);
}
