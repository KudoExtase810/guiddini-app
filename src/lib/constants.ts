/**
 * Base URL of guiddini-api. Override with `VITE_API_URL` in a `.env.local`
 * so the LAN/ngrok host can change without touching source.
 *
 * Heads up: this has to match `baseURL` in the API's `src/lib/auth.ts`, or
 * Better Auth will reject the callback origin.
 */
export const API_URL =
    import.meta.env.VITE_API_URL ??
    "https://6372-105-103-191-67.ngrok-free.app";

/** localStorage keys. Namespaced so nothing collides with plugin storage. */
export const STORAGE_KEYS = {
    token: "guiddini_token",
    language: "guiddini_language",
    onboarded: "guiddini_onboarded",
    recentSearches: "guiddini_recent_searches",
    pendingOtpEmail: "guiddini_pending_otp_email",
} as const;

export const APP_VERSION = "1.0.0";

/** Max photos an activity can carry — mirrors the API's own cap. */
export const MAX_ACTIVITY_MEDIA = 6;

/** Upper bound of the price filter slider, in DA. */
export const MAX_PRICE = 20000;

/** How far ahead the booking date strip runs. */
export const BOOKING_DAYS_AHEAD = 30;

/** Guests allowed on a single booking. */
export const MIN_GUESTS = 1;
export const MAX_GUESTS = 20;

/**
 * Stock imagery for the hero banner and onboarding slides — the same shots
 * the native app ships with, so both clients look like one product.
 */
export const HERO_IMAGE =
    "https://images.unsplash.com/photo-1549145177-238518f1ec1a?auto=format&fit=crop&w=1200&q=80";

export const ONBOARDING_SLIDES = [
    {
        image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80",
        titleKey: "onboarding.slides.discover.title",
        descriptionKey: "onboarding.slides.discover.description",
    },
    {
        image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
        titleKey: "onboarding.slides.locals.title",
        descriptionKey: "onboarding.slides.locals.description",
    },
    {
        image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80",
        titleKey: "onboarding.slides.book.title",
        descriptionKey: "onboarding.slides.book.description",
    },
] as const;
