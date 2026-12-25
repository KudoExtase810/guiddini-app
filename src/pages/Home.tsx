import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { ActivityCard, ActivityCardSkeleton } from "@/components/ActivityCard";
import { FeaturedCard, FeaturedCardSkeleton } from "@/components/FeaturedCard";
import { HScroll, Screen } from "@/components/layout/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
} from "@/components/ui/carousel";
import { Chip } from "@/components/ui/chip";
import { HERO_IMAGE } from "@/lib/constants";
import { getCategories } from "@/services/category";
import { getHomeFeed } from "@/services/activity";
import type { ActivityCard as ActivityCardType } from "@/types/api";

/**
 * A home row: peeking cards the user flicks through, mirroring the horizontal
 * FlatList in the native app.
 *
 * `basis-[62%]` replaces the old measured pixel width — the card sizes itself
 * off the slide, so it reflows on rotation without a resize listener.
 * `dragFree` keeps the native feel: the row coasts to a stop wherever the
 * flick ends instead of snapping one card at a time.
 *
 * No prev/next arrows here on purpose — this is a touch surface, and the
 * arrows are a desktop affordance the native app doesn't have.
 */
function CarouselRow({
    activities,
    isLoading,
    variant,
}: {
    activities: ActivityCardType[];
    isLoading: boolean;
    variant: "card" | "featured";
}) {
    const items = isLoading ? [null, null] : activities;

    return (
        <Carousel
            opts={{ align: "start", dragFree: true, containScroll: "trimSnaps" }}
        >
            {/* The negative inline-start margin on CarouselContent cancels the
                first slide's gutter, so px-5 lines the row up with the
                headings above it. */}
            <CarouselContent className="-ms-3 px-5">
                {items.map((activity, index) => (
                    <CarouselItem
                        key={activity?.id ?? index}
                        className="ps-3 basis-[62%] max-w-[320px]"
                    >
                        {activity === null ? (
                            variant === "featured" ? (
                                <FeaturedCardSkeleton />
                            ) : (
                                <ActivityCardSkeleton />
                            )
                        ) : variant === "featured" ? (
                            <FeaturedCard activity={activity} />
                        ) : (
                            <ActivityCard activity={activity} />
                        )}
                    </CarouselItem>
                ))}
            </CarouselContent>
        </Carousel>
    );
}

export default function Home() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const { data: feed, isLoading } = useQuery({
        queryKey: ["home"],
        queryFn: getHomeFeed,
    });

    const { data: categories = [] } = useQuery({
        queryKey: ["categories"],
        queryFn: getCategories,
        staleTime: 1000 * 60 * 60,
    });

    return (
        <Screen withDock>
            {/* Brand + search */}
            <div className="flex flex-col gap-4 px-5 pt-3">
                <div className="flex h-10 items-center justify-between">
                    <span className="font-display text-2xl font-extrabold text-primary">
                        Guiddini
                    </span>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/search")}
                    className="flex h-12 items-center gap-3 rounded-full bg-card px-4 text-start shadow-field transition-transform active:scale-[0.99]"
                >
                    <HugeiconsIcon
                        icon={Search01Icon}
                        strokeWidth={2}
                        className="size-[18px] shrink-0 text-muted-foreground"
                    />
                    <span className="flex-1 truncate text-sm text-muted-foreground">
                        {t("home.searchPlaceholder")}
                    </span>
                </button>
            </div>

            {/* Hero banner */}
            <div className="px-5 pt-5">
                <div className="relative aspect-[8/5] overflow-hidden rounded-3xl">
                    <img
                        src={HERO_IMAGE}
                        alt=""
                        className="absolute inset-0 size-full object-cover"
                    />
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/65 to-black/5 p-5 text-white">
                        <h2 className="text-2xl leading-tight font-bold">
                            {t("home.hero.title")}
                        </h2>
                        <p className="mt-1 text-sm text-white/85">
                            {t("home.hero.subtitle")}
                        </p>
                    </div>
                </div>
            </div>

            {/* Categories */}
            {categories.length > 0 ? (
                <HScroll className="mt-5">
                    {categories.map((category) => (
                        <Chip
                            key={category.id}
                            size="lg"
                            variant="outline"
                            color="default"
                            className="bg-card shadow-field"
                            onClick={() =>
                                navigate(`/explore?category=${category.id}`)
                            }
                        >
                            {category.label}
                        </Chip>
                    ))}
                </HScroll>
            ) : null}

            {/* Available activities */}
            <section className="mt-7 flex flex-col gap-4">
                <SectionHeader
                    title={t("home.activities.title")}
                    subtitle={t("home.activities.subtitle")}
                />
                <CarouselRow
                    activities={feed?.available ?? []}
                    isLoading={isLoading}
                    variant="card"
                />
            </section>

            {/* Featured experiences */}
            <section className="mt-8 flex flex-col gap-4">
                <SectionHeader
                    title={t("home.experiences.title")}
                    subtitle={t("home.experiences.subtitle")}
                />
                <CarouselRow
                    activities={feed?.featured ?? []}
                    isLoading={isLoading}
                    variant="featured"
                />
            </section>
        </Screen>
    );
}
