import { useState } from "react";
import {
    useInfiniteQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    Calendar03Icon,
    Location01Icon,
    UserGroupIcon,
} from "@hugeicons/core-free-icons";

import { BookingStatusChip } from "@/components/BookingStatusChip";
import { EmptyState } from "@/components/EmptyState";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Screen } from "@/components/layout/Screen";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { coverImage, formatPrice, formatShortDate } from "@/lib/format";
import { wilayaName } from "@/lib/wilayas";
import {
    cancelBooking,
    confirmBooking,
    getIncomingBookings,
} from "@/services/booking";
import type { Booking, BookingStatus } from "@/types/api";

const PAGE_SIZE = 10;

const FILTERS: (BookingStatus | "ALL")[] = [
    "ALL",
    "PENDING",
    "CONFIRMED",
    "CANCELLED",
    "COMPLETED",
];

function IncomingBookingCard({
    booking,
    onConfirm,
    onDecline,
    isBusy,
}: {
    booking: Booking;
    onConfirm: (booking: Booking) => void;
    onDecline: (booking: Booking) => void;
    isBusy: boolean;
}) {
    const { t } = useTranslation();
    const cover = coverImage(booking.activity.media);

    return (
        <article className="flex flex-col gap-3 rounded-3xl bg-card p-3 shadow-surface">
            <div className="flex gap-3">
                <div className="size-20 shrink-0 overflow-hidden rounded-2xl bg-muted">
                    {cover ? (
                        <img
                            src={cover}
                            alt=""
                            loading="lazy"
                            className="size-full object-cover"
                        />
                    ) : null}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-2 flex-1 text-sm font-semibold">
                            {booking.activity.title}
                        </h3>
                        <BookingStatusChip status={booking.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {t("incomingBookings.bookedBy", {
                            name: booking.user.name,
                        })}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <HugeiconsIcon
                                icon={UserGroupIcon}
                                strokeWidth={2}
                                className="size-3"
                            />
                            {t("bookings.guests", { count: booking.guests })}
                        </span>
                        <span className="flex min-w-0 items-center gap-1">
                            <HugeiconsIcon
                                icon={Location01Icon}
                                strokeWidth={2}
                                className="size-3 shrink-0"
                            />
                            <span className="truncate">
                                {wilayaName(booking.activity.wilaya)}
                            </span>
                        </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {formatShortDate(booking.date)}
                    </p>
                </div>
            </div>

            {booking.notes ? (
                <div className="rounded-2xl bg-muted p-3">
                    <p className="text-xs text-muted-foreground">
                        {t("incomingBookings.notes")}
                    </p>
                    <p className="text-sm">{booking.notes}</p>
                </div>
            ) : null}

            <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold">
                    {formatPrice(booking.totalPrice)}
                </span>
                <div className="flex gap-2">
                    {booking.status === "PENDING" ||
                    booking.status === "CONFIRMED" ? (
                        <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => onDecline(booking)}
                        >
                            {t("incomingBookings.decline")}
                        </Button>
                    ) : null}
                    {booking.status === "PENDING" ? (
                        <Button
                            size="sm"
                            disabled={isBusy}
                            onClick={() => onConfirm(booking)}
                        >
                            {t("incomingBookings.confirm")}
                        </Button>
                    ) : null}
                </div>
            </div>
        </article>
    );
}

export default function IncomingBookings() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();

    const [status, setStatus] = useState<BookingStatus | "ALL">("ALL");
    const [toDecline, setToDecline] = useState<Booking | null>(null);

    const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
        useInfiniteQuery({
            queryKey: ["incomingBookings", status],
            queryFn: ({ pageParam }) =>
                getIncomingBookings({
                    page: pageParam,
                    pageSize: PAGE_SIZE,
                    status: status === "ALL" ? undefined : status,
                }),
            initialPageParam: 1,
            getNextPageParam: (lastPage) =>
                lastPage.pagination.hasNext
                    ? lastPage.pagination.page + 1
                    : undefined,
        });

    const sentinel = useInfiniteScroll(
        () => fetchNextPage(),
        !!hasNextPage && !isFetchingNextPage,
    );

    const refresh = () =>
        queryClient.invalidateQueries({ queryKey: ["incomingBookings"] });

    const confirmMutation = useMutation({
        mutationFn: (id: string) => confirmBooking(id),
        onSuccess: () => {
            refresh();
            toast.success(t("incomingBookings.confirmed"));
        },
        onError: () => toast.error(t("incomingBookings.confirmFailed")),
    });

    const declineMutation = useMutation({
        mutationFn: (id: string) => cancelBooking(id),
        onSuccess: () => {
            refresh();
            toast.success(t("incomingBookings.declined"));
        },
        onError: () => toast.error(t("incomingBookings.declineFailed")),
        onSettled: () => setToDecline(null),
    });

    const bookings = data?.pages.flatMap((page) => page.docs) ?? [];
    const busy = confirmMutation.isPending || declineMutation.isPending;

    return (
        <Screen>
            <ScreenHeader
                title={t("incomingBookings.title")}
                fallbackTo="/profile"
            />

            <div className="h-scroll items-center gap-2 px-5 py-2">
                {FILTERS.map((option) => (
                    <Chip
                        key={option}
                        size="md"
                        variant={status === option ? "soft" : "outline"}
                        color={status === option ? "primary" : "default"}
                        onClick={() => setStatus(option)}
                    >
                        {option === "ALL"
                            ? t("incomingBookings.filters.all")
                            : t(`bookings.status.${option}`)}
                    </Chip>
                ))}
            </div>

            {isLoading ? (
                <div className="flex flex-col gap-3 px-5 pt-2">
                    {[0, 1, 2].map((i) => (
                        <Skeleton key={i} className="h-40 rounded-3xl" />
                    ))}
                </div>
            ) : bookings.length === 0 ? (
                <div className="flex flex-1 items-center justify-center">
                    <EmptyState
                        icon={
                            <HugeiconsIcon
                                icon={Calendar03Icon}
                                strokeWidth={2}
                                className="size-6"
                            />
                        }
                        title={t("incomingBookings.emptyTitle")}
                        body={t("incomingBookings.emptyBody")}
                    />
                </div>
            ) : (
                <>
                    <div className="flex flex-col gap-3 px-5 pt-1 pb-8">
                        {bookings.map((booking) => (
                            <IncomingBookingCard
                                key={booking.id}
                                booking={booking}
                                isBusy={busy}
                                onConfirm={(item) =>
                                    confirmMutation.mutate(item.id)
                                }
                                onDecline={setToDecline}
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

            <AlertDialog
                open={!!toDecline}
                onOpenChange={(open) => !open && setToDecline(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {t("incomingBookings.declineTitle")}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t("incomingBookings.declineBody")}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {t("bookings.keep")}
                        </AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            disabled={declineMutation.isPending}
                            onClick={(event) => {
                                event.preventDefault();
                                if (toDecline)
                                    declineMutation.mutate(toDecline.id);
                            }}
                        >
                            {t("incomingBookings.confirmDecline")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Screen>
    );
}
