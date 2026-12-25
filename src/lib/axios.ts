import axios from "axios";
import { TOKEN_KEY } from "./auth-client";
import { API_URL } from "./constants";

// `ngrok-skip-browser-warning` is required whenever the API is fronted by an
// ngrok free tunnel. ngrok serves an HTML interstitial instead of proxying
// any GET that carries a browser User-Agent — which every request from the
// Capacitor WebView does. The result is silent and confusing: POSTs get
// through (sign-in works) while GETs come back as HTML, so the app looks
// signed out immediately after signing in successfully.
//
// The header must also be listed in the API's CORS `allowedHeaders`, or the
// preflight rejects it before the request is ever sent. It is inert once the
// API is on a real domain, so it's safe to leave in place.
const commonHeaders = { "ngrok-skip-browser-warning": "true" };

export const api = axios.create({
    baseURL: API_URL,
    headers: commonHeaders,
});

export const apiNoAuth = axios.create({
    baseURL: API_URL,
    headers: commonHeaders,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

/**
 * The API answers errors as `{ message }`. Axios buries that under
 * `error.response.data`, so every catch block in the app would otherwise
 * repeat the same three lines of digging.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError(error)) {
        const message = (error.response?.data as { message?: string } | undefined)
            ?.message;
        if (message) return message;
        if (!error.response) return fallback;
    }
    if (error instanceof Error && error.message) return error.message;
    return fallback;
}
