import { authClient, clearAuthToken } from "@/lib/auth-client";

/**
 * Sends a 6-digit OTP to the user's email for passwordless sign-in.
 */
export async function sendSignInOtp(email: string) {
    const { data, error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
    });

    if (error) throw error;
    return data;
}

/**
 * Sign in using the email and the OTP code received. If the user doesn't
 * exist, Better Auth registers them on the spot. The bearer token is captured
 * and persisted by the `onSuccess` hook in auth-client.ts.
 */
export async function verifySignInOtp(email: string, otp: string) {
    const { data, error } = await authClient.signIn.emailOtp({ email, otp });

    if (error) throw error;
    return data;
}

export async function updateName(name: string) {
    const { data, error } = await authClient.updateUser({ name });

    if (error) throw error;
    return data;
}

/**
 * Ends the session server-side and drops the local token. The token has to go
 * even if the request fails — otherwise the app keeps presenting a bearer the
 * user asked to be rid of.
 */
export async function signOut(): Promise<void> {
    try {
        await authClient.signOut();
    } finally {
        clearAuthToken();
    }
}
