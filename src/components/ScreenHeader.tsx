import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ScreenHeaderProps {
    title?: string;
    right?: ReactNode;
    /** Where to land when there's nothing to go back to (deep link, reload). */
    fallbackTo?: string;
    className?: string;
}

export function ScreenHeader({
    title,
    right,
    fallbackTo = "/",
    className,
}: ScreenHeaderProps) {
    const navigate = useNavigate();
    const { t } = useTranslation();

    // React Router tracks position in the history stack via `idx`. Anything
    // greater than 0 means there's an entry to go back to — a hard reload on
    // a detail URL has none, and navigate(-1) would leave the app.
    const canGoBack =
        ((window.history.state?.idx as number | undefined) ?? 0) > 0;

    return (
        <header
            className={cn(
                "flex h-14 shrink-0 items-center justify-between gap-2 px-4",
                className,
            )}
        >
            <div className="flex min-w-0 flex-1 items-center gap-1">
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("common.back")}
                    onClick={() =>
                        canGoBack ? navigate(-1) : navigate(fallbackTo)
                    }
                >
                    <HugeiconsIcon
                        icon={ArrowLeft02Icon}
                        strokeWidth={2}
                        className="size-5 rtl-flip"
                    />
                </Button>
                {title ? (
                    <h1 className="truncate text-xl font-semibold">{title}</h1>
                ) : null}
            </div>
            {right}
        </header>
    );
}
