import i18n from "./i18n";

export function formatPrice(amount: number): string {
    return `${amount.toLocaleString(i18n.language)} DA`;
}

export function formatMonthYear(iso: string): string {
    return new Date(iso).toLocaleDateString(i18n.language, {
        month: "short",
        year: "numeric",
    });
}

export function formatFullDate(iso: string): string {
    return new Date(iso).toLocaleDateString(i18n.language, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export function formatShortDate(iso: string): string {
    return new Date(iso).toLocaleDateString(i18n.language, {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

/** Weekday / day / month pieces for the booking date strip. */
export function dateParts(date: Date): {
    weekday: string;
    day: string;
    month: string;
} {
    return {
        weekday: date.toLocaleDateString(i18n.language, { weekday: "short" }),
        day: String(date.getDate()),
        month: date.toLocaleDateString(i18n.language, { month: "short" }),
    };
}

/**
 * First image on a record, falling back to whatever media exists — an
 * activity that is video-only should still show something.
 */
export function coverImage(
    media: { url: string; type: string }[],
): string | undefined {
    return media.find((m) => m.type === "IMAGE")?.url ?? media[0]?.url;
}
