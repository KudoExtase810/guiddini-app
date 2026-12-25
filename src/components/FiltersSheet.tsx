import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import { Slider } from "@/components/ui/slider";
import { MAX_PRICE } from "@/lib/constants";
import type { ActivitySort } from "@/services/activity";
import type { Category } from "@/types/api";

export const SORT_KEYS: ActivitySort[] = [
    "recent",
    "priceAsc",
    "priceDesc",
    "ratingDesc",
];

export type FiltersState = {
    categoryId: number | null;
    minPrice: number;
    maxPrice: number;
    minRating: number;
    sort: ActivitySort;
};

export const DEFAULT_FILTERS: FiltersState = {
    categoryId: null,
    minPrice: 0,
    maxPrice: MAX_PRICE,
    minRating: 0,
    sort: "recent",
};

const RATING_OPTIONS = [0, 3, 4, 4.5];

interface FiltersSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    categories: Category[];
    value: FiltersState;
    onApply: (next: FiltersState) => void;
}

function FilterChip({
    label,
    selected,
    onClick,
}: {
    label: string;
    selected: boolean;
    onClick: () => void;
}) {
    return (
        <Chip
            size="md"
            variant={selected ? "solid" : "outline"}
            color={selected ? "primary" : "default"}
            onClick={onClick}
        >
            {label}
        </Chip>
    );
}

export function FiltersSheet({
    open,
    onOpenChange,
    categories,
    value,
    onApply,
}: FiltersSheetProps) {
    const { t } = useTranslation();
    const [draft, setDraft] = useState<FiltersState>(value);

    // Re-sync the draft with the applied filters each time the sheet opens, so
    // a dismissed edit doesn't leak into the next one.
    useEffect(() => {
        if (open) setDraft(value);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent className="max-h-[88vh]">
                <DrawerHeader className="px-5 pb-2 text-start!">
                    <DrawerTitle className="text-lg font-semibold">
                        {t("explore.filtersTitle")}
                    </DrawerTitle>
                    <DrawerDescription className="sr-only">
                        {t("explore.filters")}
                    </DrawerDescription>
                </DrawerHeader>

                <div className="flex flex-col gap-6 overflow-y-auto px-5 pb-4">
                    {/* Category */}
                    <section className="flex flex-col gap-3">
                        <h3 className="text-sm font-semibold">
                            {t("explore.category")}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            <FilterChip
                                label={t("explore.categoryAll")}
                                selected={draft.categoryId === null}
                                onClick={() =>
                                    setDraft((d) => ({
                                        ...d,
                                        categoryId: null,
                                    }))
                                }
                            />
                            {categories.map((category) => (
                                <FilterChip
                                    key={category.id}
                                    label={category.label}
                                    selected={draft.categoryId === category.id}
                                    onClick={() =>
                                        setDraft((d) => ({
                                            ...d,
                                            categoryId: category.id,
                                        }))
                                    }
                                />
                            ))}
                        </div>
                    </section>

                    {/* Price */}
                    <section className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold">
                                {t("explore.priceRange")}
                            </h3>
                            <span className="text-sm text-muted-foreground">
                                {draft.minPrice.toLocaleString()} –{" "}
                                {draft.maxPrice.toLocaleString()} DA
                            </span>
                        </div>
                        <Slider
                            value={[draft.minPrice, draft.maxPrice]}
                            min={0}
                            max={MAX_PRICE}
                            step={500}
                            minStepsBetweenThumbs={1}
                            onValueChange={([min, max]) =>
                                setDraft((d) => ({
                                    ...d,
                                    minPrice: min,
                                    maxPrice: max,
                                }))
                            }
                        />
                    </section>

                    {/* Rating */}
                    <section className="flex flex-col gap-3">
                        <h3 className="text-sm font-semibold">
                            {t("explore.minRating")}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {RATING_OPTIONS.map((rating) => (
                                <FilterChip
                                    key={rating}
                                    label={
                                        rating === 0
                                            ? t("explore.anyRating")
                                            : `${rating}★+`
                                    }
                                    selected={draft.minRating === rating}
                                    onClick={() =>
                                        setDraft((d) => ({
                                            ...d,
                                            minRating: rating,
                                        }))
                                    }
                                />
                            ))}
                        </div>
                    </section>

                    {/* Sort */}
                    <section className="flex flex-col gap-3">
                        <h3 className="text-sm font-semibold">
                            {t("explore.sortBy")}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {SORT_KEYS.map((key) => (
                                <FilterChip
                                    key={key}
                                    label={t(`explore.sort.${key}`)}
                                    selected={draft.sort === key}
                                    onClick={() =>
                                        setDraft((d) => ({ ...d, sort: key }))
                                    }
                                />
                            ))}
                        </div>
                    </section>

                    <div className="flex gap-3 pt-1 pb-safe">
                        <Button
                            variant="outline"
                            size="lg"
                            className="flex-1"
                            onClick={() => setDraft(DEFAULT_FILTERS)}
                        >
                            {t("explore.reset")}
                        </Button>
                        <Button
                            size="lg"
                            className="flex-1"
                            onClick={() => {
                                onApply(draft);
                                onOpenChange(false);
                            }}
                        >
                            {t("explore.apply")}
                        </Button>
                    </div>
                </div>
            </DrawerContent>
        </Drawer>
    );
}
