import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    ArrowLeft02Icon,
    Clock01Icon,
    Location01Icon,
    Search01Icon,
    StarIcon,
} from "@hugeicons/core-free-icons";

import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { useDebounced } from "@/hooks/useDebounced";
import { STORAGE_KEYS } from "@/lib/constants";
import { coverImage, formatPrice } from "@/lib/format";
import { wilayaName } from "@/lib/wilayas";
import { getActivities } from "@/services/activity";
import { getCategories } from "@/services/category";
import type { ActivityCard as ActivityCardType } from "@/types/api";

const MAX_RECENT = 8;

function readRecent(): string[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.recentSearches);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
        return [];
    }
}

function ResultRow({
    activity,
    onOpen,
}: {
    activity: ActivityCardType;
    onOpen: () => void;
}) {
    const cover = coverImage(activity.media);

    return (
        <Link
            to={`/activity/${activity.id}`}
            onClick={onOpen}
            className="flex items-center gap-3 px-5 py-2.5 transition-colors active:bg-muted"
        >
            <div className="size-16 shrink-0 overflow-hidden rounded-2xl bg-muted">
                {cover ? (
                    <img
                        src={cover}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover"
                    />
                ) : null}
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                    {activity.title}
                </p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <HugeiconsIcon
                        icon={Location01Icon}
                        strokeWidth={2}
                        className="size-3 shrink-0"
                    />
                    <span className="truncate">
                        {wilayaName(activity.wilaya)}
                    </span>
                    <HugeiconsIcon
                        icon={StarIcon}
                        strokeWidth={2}
                        className="size-3 shrink-0 fill-primary text-primary"
                    />
                    <span>{activity.averageRating.toFixed(1)}</span>
                </div>
                <p className="text-sm font-bold">
                    {formatPrice(activity.price)}
                </p>
            </div>
        </Link>
    );
}

export default function Search() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [q, setQ] = useState("");
    const debouncedQ = useDebounced(q);
    const [recent, setRecent] = useState<string[]>(readRecent);

    // Autofocus straight into the field — the user tapped a search bar to get
    // here, so the keyboard should already be up.
    useEffect(() => {
        const timer = setTimeout(() => {
            document
                .querySelector<HTMLInputElement>("input[type=search]")
                ?.focus();
        }, 80);
        return () => clearTimeout(timer);
    }, []);

    const saveRecent = (term: string) => {
        const next = [term, ...recent.filter((r) => r !== term)].slice(
            0,
            MAX_RECENT,
        );
        setRecent(next);
        localStorage.setItem(
            STORAGE_KEYS.recentSearches,
            JSON.stringify(next),
        );
    };

    const clearRecent = () => {
        setRecent([]);
        localStorage.removeItem(STORAGE_KEYS.recentSearches);
    };

    const { data, isFetching } = useQuery({
        queryKey: ["search", debouncedQ],
        queryFn: () => getActivities({ q: debouncedQ, pageSize: 12 }),
        enabled: debouncedQ.trim().length > 0,
    });

    const { data: categories = [] } = useQuery({
        queryKey: ["categories"],
        queryFn: getCategories,
        staleTime: 1000 * 60 * 60,
    });

    const results = debouncedQ.trim() ? (data?.docs ?? []) : [];

    return (
        <Screen>
            <div className="flex items-center gap-2 px-4 pt-3 pb-2">
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("common.back")}
                    onClick={() => navigate(-1)}
                >
                    <HugeiconsIcon
                        icon={ArrowLeft02Icon}
                        strokeWidth={2}
                        className="size-5 rtl-flip"
                    />
                </Button>
                <form
                    className="flex-1"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (q.trim()) saveRecent(q.trim());
                    }}
                >
                    <SearchInput
                        value={q}
                        onChange={(event) => setQ(event.target.value)}
                        placeholder={t("search.placeholder")}
                    />
                </form>
            </div>

            {q.trim().length === 0 ? (
                <div className="flex flex-col gap-6 pt-4">
                    {recent.length > 0 ? (
                        <section className="flex flex-col gap-2">
                            <div className="flex items-center justify-between px-5">
                                <h2 className="text-sm font-semibold">
                                    {t("search.recent")}
                                </h2>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={clearRecent}
                                >
                                    {t("search.clearAll")}
                                </Button>
                            </div>
                            {recent.map((term) => (
                                <button
                                    key={term}
                                    type="button"
                                    onClick={() => setQ(term)}
                                    className="flex items-center gap-3 px-5 py-2.5 text-start transition-colors active:bg-muted"
                                >
                                    <HugeiconsIcon
                                        icon={Clock01Icon}
                                        strokeWidth={2}
                                        className="size-4 shrink-0 text-muted-foreground"
                                    />
                                    <span className="flex-1 truncate text-sm">
                                        {term}
                                    </span>
                                </button>
                            ))}
                        </section>
                    ) : null}

                    <section className="flex flex-col gap-3">
                        <h2 className="px-5 text-sm font-semibold">
                            {t("search.suggestions")}
                        </h2>
                        <div className="flex flex-wrap gap-2 px-5">
                            {categories.map((category) => (
                                <Chip
                                    key={category.id}
                                    variant="outline"
                                    color="default"
                                    onClick={() =>
                                        navigate(
                                            `/explore?category=${category.id}`,
                                        )
                                    }
                                >
                                    {category.label}
                                </Chip>
                            ))}
                        </div>
                    </section>

                    {recent.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 px-8 pt-10 text-center">
                            <HugeiconsIcon
                                icon={Search01Icon}
                                strokeWidth={2}
                                className="size-7 text-muted-foreground"
                            />
                            <p className="text-sm text-muted-foreground">
                                {t("search.empty")}
                            </p>
                        </div>
                    ) : null}
                </div>
            ) : isFetching && results.length === 0 ? (
                <div className="flex justify-center pt-16">
                    <Spinner className="size-6 text-muted-foreground" />
                </div>
            ) : results.length === 0 ? (
                <div className="flex flex-col items-center gap-3 px-8 pt-16 text-center">
                    <HugeiconsIcon
                        icon={Search01Icon}
                        strokeWidth={2}
                        className="size-7 text-muted-foreground"
                    />
                    <p className="text-sm text-muted-foreground">
                        {t("search.noResults")}
                    </p>
                </div>
            ) : (
                <div className="flex flex-col pt-2">
                    {results.map((activity) => (
                        <ResultRow
                            key={activity.id}
                            activity={activity}
                            onOpen={() => {
                                if (debouncedQ.trim())
                                    saveRecent(debouncedQ.trim());
                            }}
                        />
                    ))}
                </div>
            )}
        </Screen>
    );
}
