import { emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { API_URL, STORAGE_KEYS } from "./constants";

export const TOKEN_KEY = STORAGE_KEYS.token;

export type UserRole = "ADMIN" | "PROVIDER" | "CLIENT";

export const authClient = createAuthClient({
    plugins: [
        emailOTPClient(),
        // `role` is declared as an additionalField on the API's user model
        // (see guiddini-api `src/lib/auth.ts`). Inferring it here is what
        // puts it on `session.user` with a real type instead of `unknown`.
        inferAdditionalFields({
            user: {
                role: { type: "string" },
            },
        }),
    ],
    baseURL: API_URL,
    basePath: "/auth",
    fetchOptions: {
        // See lib/axios.ts. This one matters most on `GET /auth/get-session`:
        // without it an ngrok-fronted API answers the session check with an
        // HTML interstitial, so the app renders as signed out even though
        // sign-in (a POST, which ngrok lets through) just succeeded.
        headers: { "ngrok-skip-browser-warning": "true" },
        auth: {
            type: "Bearer",
            token: () => localStorage.getItem(TOKEN_KEY) || "",
        },

        // There are no cookies to lean on inside a Capacitor WebView (the app
        // runs on capacitor://localhost, a different origin than the API), so
        // the session rides on a bearer token instead. The server hands it
        // back on the sign-in response and we hold onto it here.
        onSuccess: (ctx) => {
            const authToken = ctx.response.headers.get("set-auth-token");

            if (authToken) {
                localStorage.setItem(TOKEN_KEY, authToken);
            }
        },
    },
});

export function clearAuthToken(): void {
    localStorage.removeItem(TOKEN_KEY);
}
