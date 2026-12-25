import { STORAGE_KEYS } from "./constants";

/**
 * The in-progress sign-in, persisted across app restarts.
 *
 * Getting an OTP means leaving the app for a mail client, and Android is free
 * to tear the WebView down while we're backgrounded. Anything held only in
 * React state — or in sessionStorage, which is scoped to the WebView instance
 * — is gone when the user comes back, dropping them at the email step with a
 * code in hand and nowhere to type it.
 *
 * localStorage survives that. The TTL matches how long the code is valid for,
 * so a stale flow can't strand someone on an OTP screen for a code that
 * expired days ago.
 */
export type OtpFlow = {
    email: string;
    /** Digits entered so far, so a background/restore doesn't lose them. */
    code: string;
    /** Epoch ms when the resend button becomes available again. */
    resendAt: number;
};

/** Matches the OTP's server-side validity. */
export const OTP_FLOW_TTL_MS = 10 * 60 * 1000;

type StoredFlow = OtpFlow & { ts: number };

export function loadOtpFlow(): OtpFlow | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.pendingOtpEmail);
        if (!raw) return null;

        const saved = JSON.parse(raw) as Partial<StoredFlow>;
        if (
            !saved.email ||
            !saved.ts ||
            Date.now() - saved.ts >= OTP_FLOW_TTL_MS
        ) {
            clearOtpFlow();
            return null;
        }

        return {
            email: saved.email,
            code: saved.code ?? "",
            resendAt: saved.resendAt ?? 0,
        };
    } catch {
        // Corrupt payload — drop it rather than trapping the user on a screen
        // that can never restore.
        clearOtpFlow();
        return null;
    }
}

export function saveOtpFlow(flow: OtpFlow): void {
    const payload: StoredFlow = { ...flow, ts: Date.now() };
    localStorage.setItem(
        STORAGE_KEYS.pendingOtpEmail,
        JSON.stringify(payload),
    );
}

export function clearOtpFlow(): void {
    localStorage.removeItem(STORAGE_KEYS.pendingOtpEmail);
}
