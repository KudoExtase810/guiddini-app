import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import { StarIcon } from "@hugeicons/core-free-icons";

import { ActivityCard } from "@/components/ActivityCard";
import { EmptyState } from "@/components/EmptyState";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Screen } from "@/components/layout/Screen";
import { UserAvatar } from "@/components/UserAvatar";
import { Chip } from "@/components/ui/chip";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMonthYear } from "@/lib/format";
import { getProvider } from "@/services/provider";

function Stat({ value, label }: { value: string; label: string }) {
    return (
        <div className="flex flex-1 flex-col items-center gap-0.5">
            <span className="text-base font-bold">{value}</span>
            <span className="text-xs text-muted-foreground">{label}</span>
        </div>
    );
}

export default function Provider() {
    const { t } = useTranslation();
    const { id } = useParams<{ id: string }>();

    const { data: provider, isLoading } = useQuery({
        queryKey: ["provider", id],
        queryFn: () => getProvider(id!),
        enabled: !!id,
    });

    if (isLoading || !provider) {
        return (
            <Screen>
                <ScreenHeader />
                <div className="flex flex-col items-center gap-3 px-5 pt-4">
                    <Skeleton className="size-24 rounded-full" />
                    <Skeleton className="h-5 w-40 rounded-lg" />
                    <Skeleton className="h-4 w-24 rounded-lg" />
                </div>
            </Screen>
        );
    }

    return (
        <Screen>
            <ScreenHeader />

            <div className="flex flex-col items-center gap-3 px-5 pt-2 pb-5">
                <UserAvatar
                    name={provider.name}
                    image={provider.image}
                    className="size-24 text-xl"
                />
                <h1 className="text-xl font-bold">{provider.name}</h1>
                <Chip size="sm" variant="soft" color="primary">
                    {t("provider.role")}
                </Chip>
            </div>

            <div className="flex items-center px-5 py-4">
                <Stat
                    value={String(provider.activitiesCount)}
                    label={t("provider.stats.activities")}
                />
                <span className="h-8 w-px bg-border" />
                <div className="flex flex-1 flex-col items-center gap-0.5">
                    <span className="flex items-center gap-1 text-base font-bold">
                        <HugeiconsIcon
                            icon={StarIcon}
                            strokeWidth={2}
                            className="size-3.5 fill-primary text-primary"
                        />
                        {provider.averageRating.toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {t("provider.stats.rating")}
                    </span>
                </div>
                <span className="h-8 w-px bg-border" />
                <Stat
                    value={formatMonthYear(provider.createdAt)}
                    label={t("provider.stats.joined")}
                />
            </div>

            <Separator className="mx-5 mb-4 data-horizontal:w-auto" />

            <h2 className="px-5 pb-2 text-base font-semibold">
                {t("provider.activitiesTitle", { name: provider.name })}
            </h2>

            {provider.activities.length === 0 ? (
                <EmptyState title={t("provider.noActivities")} />
            ) : (
                <div className="grid grid-cols-2 items-start gap-3 px-5 pb-10">
                    {provider.activities.map((activity) => (
                        <ActivityCard key={activity.id} activity={activity} />
                    ))}
                </div>
            )}
        </Screen>
    );
}
