import { useMemo } from "react";

export type Platform = "capacitor" | "web";

/** Non-hook variant for stores and plain helpers. */
export function detectPlatform(): Platform {
    const isCapacitor =
        !!(window as any).Capacitor ||
        navigator.userAgent.includes("Capacitor");

    return isCapacitor ? "capacitor" : "web";
}

export function isNative(): boolean {
    return detectPlatform() === "capacitor";
}

export function usePlatform(): Platform {
    return useMemo(detectPlatform, []);
}
