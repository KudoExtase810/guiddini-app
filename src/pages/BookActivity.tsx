import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    CheckmarkCircle02Icon,
    MinusSignIcon,
    PlusSignIcon,
} from "@hugeicons/core-free-icons";

import { ScreenHeader } from "@/components/ScreenHeader";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
    BOOKING_DAYS_AHEAD,
    MAX_GUESTS,
    MIN_GUESTS,
} from "@/lib/constants";
import {
    coverImage,
    dateParts,
    formatFullDate,
    formatPrice,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { wilayaName } from "@/lib/wilayas";
import { createBooking } from "@/services/booking";
import { getActivity } from "@/services/activity";
import type { Booking } from "@/types/api";

/** Bookable days start tomorrow, pinned to 09:00 local. */
function nextDays(count: number): Date[] {
    const today = new Date();
    today.setHours(9, 0, 0, 0);
    return Array.from({ length: count }, (_, i) => {
        const day = new Date(today);
        day.setDate(day.getDate() + i + 1);
        return day;
    });
}

function DateStrip({
    selected,
    onSelect,
}: {
    selected: string;
    onSelect: (iso: string) => void;
}) {
    const days = useMemo(() => nextDays(BOOKING_DAYS_AHEAD), []);

    return (
        <div className="h-scroll gap-2 px-5">
            {days.map((day) => {
                const iso = day.toISOString();
                const isSelected = iso === selected;
                const { weekday, day: dayNumber, month } = dateParts(day);

                return (
                    <button
                        key={iso}
                        type="button"
                        onClick={() => onSelect(iso)}
                        className={cn(
                            "flex w-16 shrink-0 flex-col items-center gap-0.5 rounded-2xl py-3 transition-colors",
                            isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-card shadow-field",
                        )}
                    >
                        <span
                            className={cn(
                                "text-[10px] uppercase",
                                isSelected
                                    ? "text-primary-foreground/80"
                                    : "text-muted-foreground",
                            )}
                        >
                            {weekday}
                        </span>
                        <span className="text-lg font-bold">{dayNumber}</span>
                        <span
                            className={cn(
                                "text-[10px]",
                                isSelected
                                    ? "text-primary-foreground/80"
                                    : "text-muted-foreground",
                            )}
                        >
                            {month}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

function SummaryRow({
    label,
    value,
    bold,
}: {
    label: string;
    value: string;
    bold?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">{label}</span>
            <span
                className={cn(
                    "max-w-[60%] truncate text-sm text-end",
                    bold ? "font-bold" : "font-medium",
                )}
            >
                {value}
            </span>
        </div>
    );
}

export default function BookActivity() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const queryClient = useQueryClient();

    const { data: activity, isLoading } = useQuery({
        queryKey: ["activity", id],
        queryFn: () => getActivity(id!),
        enabled: !!id,
    });

    const [date, setDate] = useState("");
    const [guests, setGuests] = useState(MIN_GUESTS);
    const [notes, setNotes] = useState("");
    const [confirmed, setConfirmed] = useState<Booking | null>(null);

    const total = (activity?.price ?? 0) * guests;

    const mutation = useMutation({
        mutationFn: createBooking,
        onSuccess: (booking) => {
            queryClient.invalidateQueries({ queryKey: ["myBookings"] });
            setConfirmed(booking);
        },
        onError: () => toast.error(t("booking.errors.failed")),
    });

    if (isLoading || !activity) {
        return (
            <Screen className="gap-3 px-5">
                <Skeleton className="h-11 w-32 rounded-full" />
                <Skeleton className="h-24 w-full rounded-3xl" />
                <Skeleton className="h-20 w-full rounded-3xl" />
                <Skeleton className="h-32 w-full rounded-3xl" />
            </Screen>
        );
    }

    if (confirmed) {
        return (
            <Screen>
                <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                    <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
                        <HugeiconsIcon
                            icon={CheckmarkCircle02Icon}
                            strokeWidth={2}
                            className="size-8"
                        />
                    </span>
                    <h1 className="text-2xl font-bold">
                        {t("booking.confirmedTitle")}
                    </h1>
                    <p className="max-w-xs text-sm text-muted-foreground">
                        {t("booking.confirmedBody")}
                    </p>
                    <div className="mt-4 flex w-full flex-col gap-3 rounded-3xl bg-card p-4 shadow-surface">
                        <SummaryRow
                            label={t("booking.summary.activity")}
                            value={activity.title}
                        />
                        <SummaryRow
                            label={t("booking.summary.date")}
                            value={formatFullDate(confirmed.date)}
                        />
                        <SummaryRow
                            label={t("booking.summary.guests")}
                            value={String(confirmed.guests)}
                        />
                        <SummaryRow
                            label={t("booking.summary.bookingId")}
                            value={confirmed.id}
                        />
                        <Separator />
                        <SummaryRow
                            label={t("booking.summary.total")}
                            value={formatPrice(confirmed.totalPrice)}
                            bold
                        />
                    </div>
                </div>
                <div className="px-5 pb-4">
                    <Button
                        size="lg"
                        className="w-full"
                        onClick={() => navigate("/bookings", { replace: true })}
                    >
                        {t("booking.done")}
                    </Button>
                </div>
            </Screen>
        );
    }

    const cover = coverImage(activity.media);

    const handleConfirm = () => {
        if (!date) {
            toast.error(t("booking.errors.dateRequired"));
            return;
        }
        mutation.mutate({
            activityId: activity.id,
            date,
            guests,
            notes: notes.trim() || undefined,
        });
    };

    return (
        <Screen className="pb-0">
            <ScreenHeader title={t("booking.title")} />

            <div className="pt-2 pb-32">
                {/* Activity preview */}
                <div className="px-5">
                    <div className="flex items-center gap-3 rounded-3xl bg-card p-3 shadow-surface">
                        <div className="size-16 shrink-0 overflow-hidden rounded-2xl bg-muted">
                            {cover ? (
                                <img
                                    src={cover}
                                    alt=""
                                    className="size-full object-cover"
                                />
                            ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                                {activity.title}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                {wilayaName(activity.wilaya)} ·{" "}
                                {activity.user.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {t("booking.from")}{" "}
                                <span className="font-bold text-foreground">
                                    {formatPrice(activity.price)}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Date */}
                <section className="flex flex-col gap-3 pt-6">
                    <h2 className="px-5 text-sm font-semibold">
                        {t("booking.fields.date")}
                    </h2>
                    <DateStrip selected={date} onSelect={setDate} />
                </section>

                {/* Guests */}
                <section className="flex flex-col gap-3 px-5 pt-6">
                    <h2 className="text-sm font-semibold">
                        {t("booking.fields.guests")}
                    </h2>
                    <div className="flex items-center justify-between rounded-3xl bg-card p-3 shadow-surface">
                        <span className="text-sm">
                            {t("booking.fields.guestsLabel", { count: guests })}
                        </span>
                        <div className="flex items-center gap-3">
                            <Button
                                variant="outline"
                                size="icon-sm"
                                aria-label="-"
                                disabled={guests <= MIN_GUESTS}
                                onClick={() =>
                                    setGuests((g) => Math.max(MIN_GUESTS, g - 1))
                                }
                            >
                                <HugeiconsIcon
                                    icon={MinusSignIcon}
                                    strokeWidth={2.5}
                                    className="size-4"
                                />
                            </Button>
                            <span className="w-6 text-center text-base font-bold">
                                {guests}
                            </span>
                            <Button
                                variant="outline"
                                size="icon-sm"
                                aria-label="+"
                                disabled={guests >= MAX_GUESTS}
                                onClick={() =>
                                    setGuests((g) => Math.min(MAX_GUESTS, g + 1))
                                }
                            >
                                <HugeiconsIcon
                                    icon={PlusSignIcon}
                                    strokeWidth={2.5}
                                    className="size-4"
                                />
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Notes */}
                <section className="flex flex-col gap-3 px-5 pt-6">
                    <h2 className="text-sm font-semibold">
                        {t("booking.fields.notes")}
                    </h2>
                    <Textarea
                        value={notes}
                        rows={4}
                        onChange={(event) => setNotes(event.target.value)}
                        placeholder={t("booking.fields.notesPlaceholder")}
                    />
                </section>

                {/* Price breakdown */}
                <section className="px-5 pt-6">
                    <div className="flex flex-col gap-3 rounded-3xl bg-card p-4 shadow-surface">
                        <h2 className="text-sm font-semibold">
                            {t("booking.priceBreakdown")}
                        </h2>
                        <SummaryRow
                            label={`${formatPrice(activity.price)} × ${guests}`}
                            value={formatPrice(total)}
                        />
                        <Separator />
                        <SummaryRow
                            label={t("booking.summary.total")}
                            value={formatPrice(total)}
                            bold
                        />
                    </div>
                </section>
            </div>

            {/* Sticky CTA */}
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-5 pt-3 pb-safe">
                <div className="mx-auto flex max-w-md items-center gap-3 pb-3">
                    <div>
                        <p className="text-xs text-muted-foreground">
                            {t("booking.summary.total")}
                        </p>
                        <p className="text-lg font-bold">
                            {formatPrice(total)}
                        </p>
                    </div>
                    <Button
                        size="lg"
                        className="ms-auto flex-1"
                        isLoading={mutation.isPending}
                        onClick={handleConfirm}
                    >
                        {t("booking.confirm")}
                    </Button>
                </div>
            </div>
        </Screen>
    );
}
