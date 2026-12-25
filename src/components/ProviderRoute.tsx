import { Navigate, Outlet } from "react-router-dom";

import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/hooks/useSession";

/**
 * Provider-only routes (publishing, editing, incoming bookings).
 *
 * Gated on PROVIDER exactly, mirroring the API's `requireRole("PROVIDER")` —
 * an ADMIN would be turned away by the server too, so showing them the form
 * would only produce a 403 on save.
 */
const ProviderRoute = () => {
    const { isAuthenticated, isProvider, isLoading } = useSession();

    if (isLoading) {
        return (
            <div className="flex h-svh w-full items-center justify-center">
                <Spinner className="size-8 text-muted-foreground" />
            </div>
        );
    }

    if (!isAuthenticated) return <Navigate to="/sign-in" replace />;
    if (!isProvider) return <Navigate to="/profile" replace />;

    return <Outlet />;
};

export default ProviderRoute;
