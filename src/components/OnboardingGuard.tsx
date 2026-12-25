import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useOnboarding } from "@/hooks/useOnboarding";

/**
 * Onboarding runs once per install and does not require an account — it picks
 * the app's language and introduces the product, both of which have to happen
 * before the first screen is readable. It is therefore gated on a local flag,
 * not on the session.
 */
const OnboardingGuard = () => {
    const { onboarded } = useOnboarding();
    const location = useLocation();

    if (!onboarded && location.pathname !== "/onboarding") {
        return <Navigate to="/onboarding" replace />;
    }

    if (onboarded && location.pathname === "/onboarding") {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default OnboardingGuard;
