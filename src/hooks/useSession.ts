import { authClient } from "@/lib/auth-client";
import type { SessionUser, UserRole } from "@/types/api";

// Module scope, not a ref: better-auth's session store is a global singleton,
// so "has the session ever resolved" is a property of the app, not of one
// component. A per-component ref would re-arm the loading gate every time a
// guard mounts, reintroducing the flash on any navigation that happens to
// coincide with a refetch. Monotonic — it only ever flips false → true.
let sessionHasSettled = false;

/**
 * Single source of truth for "who is this and what may they see?".
 *
 * The API is the actual gate (`requireRole("PROVIDER")` on the routes these
 * flags reveal); this only decides what we *render*. Never treat `isProvider`
 * as security.
 */
export function useSession() {
    const { data: session, isPending } = authClient.useSession();

    // better-auth refetches the session whenever the document becomes visible
    // again — i.e. every time the app is resumed. During that refetch it sets
    // `isPending` back to true *if there is no cached session*, which is
    // exactly the signed-out case. A route guard that renders a spinner (or
    // null) on `isPending` therefore unmounts its whole subtree every time a
    // signed-out user backgrounds the app, throwing away any half-filled form
    // underneath it — the OTP screen being the painful one.
    //
    // Guards want "have we ever resolved?", not "is a request in flight", so
    // that a revalidation leaves the current UI on screen.
    if (!isPending) sessionHasSettled = true;

    const raw = session?.user;
    const user: SessionUser | null = raw
        ? {
              id: raw.id,
              name: raw.name,
              email: raw.email,
              image: raw.image ?? null,
              role: ((raw as { role?: string }).role as UserRole) ?? "CLIENT",
          }
        : null;

    return {
        user,
        /** True only until the session resolves for the first time. */
        isLoading: isPending && !sessionHasSettled,
        /** True while any session request is in flight, including refetches. */
        isRevalidating: isPending,
        isAuthenticated: !!user,
        // Gated on PROVIDER exactly, because that's what the API's
        // requireRole("PROVIDER") accepts — an ADMIN would 403.
        isProvider: user?.role === "PROVIDER",
    };
}
