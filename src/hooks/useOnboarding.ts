import { useSyncExternalStore } from "react";

import { STORAGE_KEYS } from "@/lib/constants";

// Onboarding is device-local: the slides collect a language preference and
// nothing else, so completion is a localStorage flag rather than server state.
// Anyone signed in or not still sees it exactly once per install.

const listeners = new Set<() => void>();

function emit(): void {
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function getSnapshot(): boolean {
    return localStorage.getItem(STORAGE_KEYS.onboarded) === "true";
}

export function markOnboarded(): void {
    localStorage.setItem(STORAGE_KEYS.onboarded, "true");
    emit();
}

/** Escape hatch for the settings screen / debugging. */
export function resetOnboarding(): void {
    localStorage.removeItem(STORAGE_KEYS.onboarded);
    emit();
}

export function needsOnboarding(): boolean {
    return !getSnapshot();
}

/**
 * Reactive so the guard re-renders the moment the last slide's CTA flips the
 * flag — a plain `localStorage.getItem` read wouldn't.
 */
export function useOnboarding(): { onboarded: boolean } {
    const onboarded = useSyncExternalStore(subscribe, getSnapshot);
    return { onboarded };
}
