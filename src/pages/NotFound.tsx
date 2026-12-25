import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/button";

export default function NotFound() {
    const { t } = useTranslation();

    return (
        <Screen className="justify-center">
            <EmptyState
                title={t("notFound.title")}
                body={t("notFound.body")}
                action={
                    <Button asChild>
                        <Link to="/">{t("notFound.cta")}</Link>
                    </Button>
                }
            />
        </Screen>
    );
}
