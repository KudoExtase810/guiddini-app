import { Navigate, Outlet } from "react-router-dom";

import { useSession } from "@/hooks/useSession";

/** The sign-in screen — pointless once a session exists. */
const AuthRoute = () => {
    const { isAuthenticated, isLoading } = useSession();

    if (isLoading) return null;

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default AuthRoute;
