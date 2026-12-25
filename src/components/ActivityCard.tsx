import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, StarIcon } from "@hugeicons/core-free-icons";

import { coverImage, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { wilayaName } from "@/lib/wilayas";
import type { ActivityCard as ActivityCardType } from "@/types/api";

interface ActivityCardProps {
    activity: ActivityCardType;
    className?: string;
}

/**
 * Fills whatever box it's given — a grid cell in Explore, a carousel slide on
 * Home. Sizing belongs to the parent so neither caller has to measure.
 */
export function ActivityCard({ activity, className }: ActivityCardProps) {
    const { t } = useTranslation();
    const cover = coverImage(activity.media);

    return (
        <Link
            to={`/activity/${activity.id}`}
            className={cn(
                "block w-full overflow-hidden rounded-3xl bg-card shadow-surface transition-transform active:scale-[0.98]",
                className,
            )}
        >
            <div className="aspect-[4/3] w-full bg-muted">
                {cover ? (
                    <img
                        src={cover}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover"
                    />
                ) : null}
            </div>
            <div className="flex flex-col gap-1 p-3">
                <p className="line-clamp-2 text-sm leading-snug font-semibold">
                    {activity.title}
                </p>
                <div className="flex items-center gap-1 text-muted-foreground">
                    <HugeiconsIcon
                        icon={Location01Icon}
                        strokeWidth={2}
                        className="size-3 shrink-0"
                    />
                    <span className="truncate text-xs">
                        {wilayaName(activity.wilaya)}
                    </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <HugeiconsIcon
                            icon={StarIcon}
                            strokeWidth={2}
                            className="size-3 fill-primary text-primary"
                        />
                        {activity.averageRating.toFixed(1)}
                    </span>
                    <span className="text-sm font-bold">
                        <span className="text-[10px] font-normal text-muted-foreground">
                            {t("explore.from")}{" "}
                        </span>
                        {formatPrice(activity.price)}
                    </span>
                </div>
            </div>
        </Link>
    );
}

export function ActivityCardSkeleton() {
    return (
        <div className="w-full animate-pulse overflow-hidden rounded-3xl bg-card shadow-surface">
            <div className="aspect-[4/3] w-full bg-muted" />
            <div className="flex flex-col gap-2 p-3">
                <div className="h-3.5 w-4/5 rounded-full bg-muted" />
                <div className="h-3 w-1/2 rounded-full bg-muted" />
                <div className="h-3.5 w-2/3 rounded-full bg-muted" />
            </div>
        </div>
    );
}
