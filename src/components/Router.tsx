import { Route, Routes } from "react-router-dom";

import AuthRoute from "./AuthRoute";
import OnboardingGuard from "./OnboardingGuard";
import ProtectedRoute from "./ProtectedRoute";
import ProviderRoute from "./ProviderRoute";
import Activity from "@/pages/Activity";
import BookActivity from "@/pages/BookActivity";
import Bookings from "@/pages/Bookings";
import EditActivity from "@/pages/EditActivity";
import Explore from "@/pages/Explore";
import Home from "@/pages/Home";
import IncomingBookings from "@/pages/IncomingBookings";
import NewActivity from "@/pages/NewActivity";
import Onboarding from "@/pages/Onboarding";
import Profile from "@/pages/Profile";
import Provider from "@/pages/Provider";
import Search from "@/pages/Search";
import SignIn from "@/pages/SignIn";
import NotFound from "@/pages/NotFound";

const Router = () => {
    return (
        <Routes>
            <Route element={<OnboardingGuard />}>
                {/* Tabs */}
                <Route path="/" element={<Home />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/bookings" element={<Bookings />} />
                <Route path="/profile" element={<Profile />} />

                {/* Pushed screens */}
                <Route path="/search" element={<Search />} />
                <Route path="/activity/:id" element={<Activity />} />
                <Route path="/provider/:id" element={<Provider />} />

                {/* Anyone signed in */}
                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/activity/:id/book"
                        element={<BookActivity />}
                    />
                </Route>

                {/* PROVIDER only — the API rejects these for everyone else,
                    so the UI shouldn't offer the form in the first place. */}
                <Route element={<ProviderRoute />}>
                    <Route path="/new-activity" element={<NewActivity />} />
                    <Route
                        path="/activity/:id/edit"
                        element={<EditActivity />}
                    />
                    <Route
                        path="/provider/bookings"
                        element={<IncomingBookings />}
                    />
                </Route>

                <Route element={<AuthRoute />}>
                    <Route path="/sign-in" element={<SignIn />} />
                </Route>

                <Route path="/onboarding" element={<Onboarding />} />
            </Route>

            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default Router;
