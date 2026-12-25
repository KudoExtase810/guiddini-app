import { Navigate, Outlet } from "react-router-dom";

import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/hooks/useSession";

/** Routes that need any signed-in account (the booking flow). */
const ProtectedRoute = () => {
    const { isAuthenticated, isLoading } = useSession();

    if (isLoading) {
        return (
            <div className="flex h-svh w-full items-center justify-center">
                <Spinner className="size-8 text-muted-foreground" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/sign-in" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
