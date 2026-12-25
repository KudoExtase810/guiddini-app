import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    ArrowLeft02Icon,
    Location01Icon,
    Share01Icon,
    StarIcon,
} from "@hugeicons/core-free-icons";

import { EmptyState } from "@/components/EmptyState";
import { MediaCarousel } from "@/components/MediaCarousel";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Screen } from "@/components/layout/Screen";
import { StarRating } from "@/components/StarRating";
import { UserAvatar } from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/useSession";
import { formatMonthYear, formatPrice } from "@/lib/format";
import { shareActivity } from "@/lib/share";
import { wilayaName } from "@/lib/wilayas";
import { getActivity } from "@/services/activity";
import type { Review } from "@/types/api";

function GlassButton({
    label,
    icon,
    onClick,
}: {
    label: string;
    icon: typeof ArrowLeft02Icon;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            className="flex size-10 items-center justify-center rounded-full bg-white/90 text-foreground shadow-surface backdrop-blur transition-transform active:scale-95"
        >
            <HugeiconsIcon
                icon={icon}
                strokeWidth={2}
                className="size-[18px] rtl-flip"
            />
        </button>
    );
}

function ReviewCard({ review }: { review: Review }) {
    return (
        <article className="flex flex-col gap-2 rounded-3xl bg-card p-4 shadow-surface">
            <div className="flex items-center gap-3">
                <UserAvatar
                    name={review.user.name}
                    image={review.user.image}
                    className="size-8"
                />
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                        {review.user.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {formatMonthYear(review.createdAt)}
                    </p>
                </div>
                <StarRating value={review.rating} />
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
                {review.comment}
            </p>
        </article>
    );
}

export default function Activity() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { user } = useSession();

    const {
        data: activity,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["activity", id],
        queryFn: () => getActivity(id!),
        enabled: !!id,
    });

    if (isLoading || (!activity && !isError)) {
        return (
            <Screen edgeToEdge>
                <Skeleton className="aspect-[6/5] w-full rounded-none" />
                <div className="flex flex-col gap-3 px-5 pt-5">
                    <Skeleton className="h-6 w-2/3 rounded-lg" />
                    <Skeleton className="h-4 w-1/3 rounded-lg" />
                    <Skeleton className="h-4 w-1/4 rounded-lg" />
                </div>
            </Screen>
        );
    }

    if (isError || !activity) {
        return (
            <Screen>
                <ScreenHeader />
                <EmptyState title={t("activity.notFound")} />
            </Screen>
        );
    }

    const handleBook = () => {
        if (!user) {
            navigate("/sign-in");
            return;
        }
        navigate(`/activity/${activity.id}/book`);
    };

    // Providers can't book their own activity (the API rejects it), so the
    // host gets the management action in the CTA slot instead.
    const isOwner = user?.id === activity.user.id;

    return (
        <Screen edgeToEdge className="pb-0">
            <div className="pb-32">
                <MediaCarousel media={activity.media} />

                <div className="flex flex-col gap-2 px-5 pt-5">
                    <div className="flex">
                        <Chip size="sm" variant="soft" color="primary">
                            {activity.category.label}
                        </Chip>
                    </div>
                    <h1 className="text-2xl leading-tight font-bold">
                        {activity.title}
                    </h1>
                    <div className="flex items-center gap-2">
                        <HugeiconsIcon
                            icon={StarIcon}
                            strokeWidth={2}
                            className="size-3.5 fill-primary text-primary"
                        />
                        <span className="text-sm font-semibold">
                            {activity.averageRating.toFixed(1)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                            ·{" "}
                            {t("activity.reviewsCount", {
                                count: activity.reviews.length,
                            })}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <HugeiconsIcon
                            icon={Location01Icon}
                            strokeWidth={2}
                            className="size-3.5"
                        />
                        {wilayaName(activity.wilaya)}
                    </div>
                </div>

                <Separator className="mx-5 my-5 data-horizontal:w-auto" />

                {/* Host */}
                <Link
                    to={`/provider/${activity.user.id}`}
                    className="flex items-center gap-3 px-5"
                >
                    <UserAvatar
                        name={activity.user.name}
                        image={activity.user.image}
                        className="size-12"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                            {t("activity.hostedBy", {
                                name: activity.user.name,
                            })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {t("activity.localProvider")}
                        </p>
                    </div>
                </Link>

                <Separator className="mx-5 my-5 data-horizontal:w-auto" />

                {/* About */}
                <section className="flex flex-col gap-2 px-5">
                    <h2 className="text-base font-semibold">
                        {t("activity.about")}
                    </h2>
                    <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                        {activity.description}
                    </p>
                </section>

                <Separator className="mx-5 my-5 data-horizontal:w-auto" />

                {/* Reviews */}
                <section className="flex flex-col gap-3 px-5">
                    <h2 className="text-base font-semibold">
                        {t("activity.reviews")} ({activity.reviews.length})
                    </h2>
                    {activity.reviews.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            {t("activity.noReviews")}
                        </p>
                    ) : (
                        activity.reviews.map((review) => (
                            <ReviewCard key={review.id} review={review} />
                        ))
                    )}
                </section>
            </div>

            {/* Floating header buttons — the gallery runs under the status bar,
                so these float on top of it rather than sitting in a header. */}
            <div className="fixed inset-x-0 top-safe z-30 mx-auto flex max-w-md items-center justify-between px-4 pt-2">
                <GlassButton
                    label={t("common.back")}
                    icon={ArrowLeft02Icon}
                    onClick={() => navigate(-1)}
                />
                <GlassButton
                    label={t("common.share")}
                    icon={Share01Icon}
                    onClick={() =>
                        shareActivity(activity.title, window.location.href)
                    }
                />
            </div>

            {/* Sticky CTA */}
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-5 pt-3 pb-safe">
                <div className="mx-auto flex max-w-md items-center gap-3 pb-3">
                    <div>
                        <p className="text-xs text-muted-foreground">
                            {t("activity.from")}
                        </p>
                        <p className="text-lg font-bold">
                            {formatPrice(activity.price)}
                            <span className="text-xs font-normal text-muted-foreground">
                                {" "}
                                {t("activity.perPerson")}
                            </span>
                        </p>
                    </div>
                    {isOwner ? (
                        <Button
                            size="lg"
                            variant="secondary"
                            className="ms-auto flex-1"
                            asChild
                        >
                            <Link to={`/activity/${activity.id}/edit`}>
                                {t("activity.editActivity")}
                            </Link>
                        </Button>
                    ) : (
                        <Button
                            size="lg"
                            className="ms-auto flex-1"
                            onClick={handleBook}
                        >
                            {t("activity.bookNow")}
                        </Button>
                    )}
                </div>
            </div>
        </Screen>
    );
}
