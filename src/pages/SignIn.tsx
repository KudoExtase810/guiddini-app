import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import LoginForm from "@/components/auth/LoginForm";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/button";

export default function SignIn() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    // React Router tracks position in the history stack via `idx`. Anything
    // greater than 0 means there's an entry to go back to — a cold start
    // straight onto /sign-in has none, so "close" goes home instead.
    const canGoBack =
        ((window.history.state?.idx as number | undefined) ?? 0) > 0;

    return (
        <Screen className="justify-center px-6">
            <div className="mx-auto w-full max-w-md py-10">
                <LoginForm />
                <div className="mt-8 flex justify-center">
                    <Button
                        variant="ghost"
                        onClick={() =>
                            canGoBack ? navigate(-1) : navigate("/")
                        }
                    >
                        {t("common.close")}
                    </Button>
                </div>
            </div>
        </Screen>
    );
}
