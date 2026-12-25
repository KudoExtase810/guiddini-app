import { Share } from "@capacitor/share";

import { isNative } from "@/hooks/usePlatform";

/**
 * Opens the OS share sheet. Falls back to the Web Share API in the browser,
 * and to the clipboard where neither exists (desktop Chrome). Never throws —
 * the user dismissing the sheet is the common "failure" and isn't an error.
 */
export async function shareActivity(title: string, url?: string): Promise<void> {
    const text = `${title} — Guiddini`;

    try {
        if (isNative()) {
            await Share.share({ title, text, url, dialogTitle: title });
            return;
        }

        if (navigator.share) {
            await navigator.share({ title, text, url });
            return;
        }

        await navigator.clipboard?.writeText(url ? `${text} ${url}` : text);
    } catch {
        // Dismissed, unsupported, or blocked — nothing worth surfacing.
    }
}
