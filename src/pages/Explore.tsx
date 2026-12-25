import { useEffect, useMemo, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, FilterHorizontalIcon } from "@hugeicons/core-free-icons";

import {
    ActivityCard,
    ActivityCardSkeleton,
} from "@/components/ActivityCard";
import { EmptyState } from "@/components/EmptyState";
import {
    DEFAULT_FILTERS,
    FiltersSheet,
    type FiltersState,
} from "@/components/FiltersSheet";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { SearchInput } from "@/components/ui/search-input";
import { Spinner } from "@/components/ui/spinner";
import { useDebounced } from "@/hooks/useDebounced";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { MAX_PRICE } from "@/lib/constants";
import { getActivities, type ActivitiesQuery } from "@/services/activity";
import { getCategories } from "@/services/category";

const PAGE_SIZE = 8;

export default function Explore() {
    const { t } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();

    const [q, setQ] = useState(searchParams.get("q") ?? "");
    const debouncedQ = useDebounced(q);
    const [filters, setFilters] = useState<FiltersState>(() => ({
        ...DEFAULT_FILTERS,
        categoryId: searchParams.get("category")
            ? Number(searchParams.get("category"))
            : null,
    }));
    const [sheetOpen, setSheetOpen] = useState(false);

    // Keep in sync when Home or Search deep-links into this tab with new
    // params, then drop them so a back-navigation doesn't re-apply a filter
    // the user has since cleared.
    useEffect(() => {
        const category = searchParams.get("category");
        const query = searchParams.get("q");
        if (!category && query === null) return;

        if (category) {
            setFilters((f) => ({ ...f, categoryId: Number(category) }));
        }
        if (query !== null) setQ(query);
        setSearchParams({}, { replace: true });
    }, [searchParams, setSearchParams]);

    const apiQuery = useMemo<Omit<ActivitiesQuery, "page">>(
        () => ({
            q: debouncedQ || undefined,
            categoryId: filters.categoryId ?? undefined,
            minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
            maxPrice:
                filters.maxPrice < MAX_PRICE ? filters.maxPrice : undefined,
            minRating: filters.minRating > 0 ? filters.minRating : undefined,
            sort: filters.sort !== "recent" ? filters.sort : undefined,
            pageSize: PAGE_SIZE,
        }),
        [debouncedQ, filters],
    );

    const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
        useInfiniteQuery({
            queryKey: ["activities", apiQuery],
            queryFn: ({ pageParam }) =>
                getActivities({ ...apiQuery, page: pageParam }),
            initialPageParam: 1,
            getNextPageParam: (lastPage) =>
                lastPage.pagination.hasNext
                    ? lastPage.pagination.page + 1
                    : undefined,
        });

    const { data: categories = [] } = useQuery({
        queryKey: ["categories"],
        queryFn: getCategories,
        staleTime: 1000 * 60 * 60,
    });

    const sentinel = useInfiniteScroll(
        () => fetchNextPage(),
        !!hasNextPage && !isFetchingNextPage,
    );

    const docs = data?.pages.flatMap((page) => page.docs) ?? [];
    const totalDocs = data?.pages[0]?.pagination.totalDocs ?? 0;

    const activeChips: { key: string; label: string; clear: () => void }[] = [];
    if (filters.categoryId) {
        const category = categories.find((c) => c.id === filters.categoryId);
        if (category) {
            activeChips.push({
                key: "category",
                label: category.label,
                clear: () => setFilters((f) => ({ ...f, categoryId: null })),
            });
        }
    }
    if (filters.minRating > 0) {
        activeChips.push({
            key: "rating",
            label: `${filters.minRating}★+`,
            clear: () => setFilters((f) => ({ ...f, minRating: 0 })),
        });
    }
    if (filters.minPrice > 0 || filters.maxPrice < MAX_PRICE) {
        activeChips.push({
            key: "price",
            label: `${filters.minPrice.toLocaleString()} – ${filters.maxPrice.toLocaleString()} DA`,
            clear: () =>
                setFilters((f) => ({
                    ...f,
                    minPrice: 0,
                    maxPrice: MAX_PRICE,
                })),
        });
    }
    if (filters.sort !== "recent") {
        activeChips.push({
            key: "sort",
            label: t(`explore.sort.${filters.sort}`),
            clear: () => setFilters((f) => ({ ...f, sort: "recent" })),
        });
    }

    return (
        <Screen withDock>
            <div className="flex flex-col gap-3 px-5 pt-3">
                <h1 className="text-2xl font-bold">{t("explore.title")}</h1>

                <div className="flex items-center gap-2">
                    <SearchInput
                        wrapperClassName="flex-1"
                        value={q}
                        onChange={(event) => setQ(event.target.value)}
                        placeholder={t("explore.searchPlaceholder")}
                    />
                    <div className="relative shrink-0">
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label={t("explore.filters")}
                            onClick={() => setSheetOpen(true)}
                        >
                            <HugeiconsIcon
                                icon={FilterHorizontalIcon}
                                strokeWidth={2}
                                className="size-[18px]"
                            />
                        </Button>
                        {activeChips.length > 0 ? (
                            <span className="pointer-events-none absolute -end-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                                {activeChips.length}
                            </span>
                        ) : null}
                    </div>
                </div>
            </div>

            {activeChips.length > 0 ? (
                <div className="h-scroll mt-3 items-center gap-2 px-5">
                    {activeChips.map((chip) => (
                        <Chip
                            key={chip.key}
                            size="md"
                            variant="soft"
                            color="primary"
                            onClick={chip.clear}
                        >
                            {chip.label}
                            <HugeiconsIcon
                                icon={Cancel01Icon}
                                strokeWidth={2.5}
                                className="size-3"
                            />
                        </Chip>
                    ))}
                    <Chip
                        size="md"
                        variant="outline"
                        color="default"
                        onClick={() => setFilters(DEFAULT_FILTERS)}
                    >
                        {t("explore.clearAll")}
                    </Chip>
                </div>
            ) : null}

            <p className="px-5 pt-3 pb-2 text-xs text-muted-foreground">
                {t("explore.results", { count: totalDocs })}
            </p>

            {isLoading ? (
                <div className="grid grid-cols-2 gap-3 px-5">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <ActivityCardSkeleton key={i} />
                    ))}
                </div>
            ) : docs.length === 0 ? (
                <EmptyState title={t("explore.noResults")} />
            ) : (
                <>
                    <div className="grid grid-cols-2 items-start gap-3 px-5">
                        {docs.map((activity) => (
                            <ActivityCard
                                key={activity.id}
                                activity={activity}
                            />
                        ))}
                    </div>
                    <div ref={sentinel} className="h-px" />
                    {isFetchingNextPage ? (
                        <div className="flex justify-center py-4">
                            <Spinner className="size-5 text-muted-foreground" />
                        </div>
                    ) : null}
                </>
            )}

            <FiltersSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                categories={categories}
                value={filters}
                onApply={setFilters}
            />
        </Screen>
    );
}
