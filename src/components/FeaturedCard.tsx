import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import { StarIcon } from "@hugeicons/core-free-icons";

import { coverImage, formatPrice } from "@/lib/format";
import { wilayaName } from "@/lib/wilayas";
import type { ActivityCard as ActivityCardType } from "@/types/api";

interface FeaturedCardProps {
    activity: ActivityCardType;
}

/** Tall image card with a gradient caption — used in the home carousels. */
export function FeaturedCard({ activity }: FeaturedCardProps) {
    const { t } = useTranslation();
    const cover = coverImage(activity.media);

    return (
        <Link
            to={`/activity/${activity.id}`}
            className="relative block aspect-[4/5] w-full overflow-hidden rounded-3xl bg-muted transition-transform active:scale-[0.98]"
        >
            {cover ? (
                <img
                    src={cover}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover"
                />
            ) : null}

            <div className="absolute inset-x-0 bottom-0 flex h-2/5 flex-col justify-end bg-gradient-to-t from-black/75 to-transparent p-4 text-white">
                <h3 className="line-clamp-2 text-base font-semibold">
                    {activity.title}
                </h3>
                <div className="mt-1 flex items-center gap-2">
                    <span className="flex items-center gap-1 text-xs text-white/90">
                        <HugeiconsIcon
                            icon={StarIcon}
                            strokeWidth={2}
                            className="size-3 fill-primary text-primary"
                        />
                        {activity.averageRating.toFixed(1)}
                    </span>
                    <span className="truncate text-xs text-white/75">
                        {wilayaName(activity.wilaya)}
                    </span>
                </div>
                <p className="mt-0.5 text-sm font-bold">
                    {formatPrice(activity.price)}{" "}
                    <span className="text-xs font-normal text-white/75">
                        {t("activity.perPerson")}
                    </span>
                </p>
            </div>
        </Link>
    );
}

export function FeaturedCardSkeleton() {
    return (
        <div className="aspect-[4/5] w-full animate-pulse rounded-3xl bg-muted" />
    );
}
