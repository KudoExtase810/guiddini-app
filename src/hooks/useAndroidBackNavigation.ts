import { useEffect } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { useLocation, useNavigate } from "react-router-dom";

import { usePlatform } from "./usePlatform";

/** Pressing back on one of these exits the app rather than going deeper. */
const ROOT_PATHS = ["/", "/explore", "/bookings", "/profile", "/onboarding"];

/**
 * Android's hardware back button, wired to the router.
 *
 * Modals handle their own back press inside the Dialog / Drawer primitives
 * (see `useCapacitorBack`), and Capacitor delivers the event to every
 * registered listener — so this deliberately does nothing while a Radix
 * overlay is mounted, or a single press would both close the sheet and
 * navigate away underneath it.
 */
export function useAndroidBackNavigation() {
    const platform = usePlatform();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (platform !== "capacitor") return;

        const listener = CapacitorApp.addListener("backButton", () => {
            if (document.querySelector("[data-state=open][role=dialog]")) {
                return;
            }

            const canGoBack =
                ((window.history.state?.idx as number | undefined) ?? 0) > 0;

            if (ROOT_PATHS.includes(location.pathname) || !canGoBack) {
                // Nothing left in the stack — let the OS take it. Home and
                // Explore are peers, not a hierarchy, so backing out of a tab
                // should leave the app, not shuffle between tabs.
                CapacitorApp.exitApp();
                return;
            }

            navigate(-1);
        });

        return () => {
            listener.then((l) => l.remove());
        };
    }, [platform, navigate, location.pathname]);
}
