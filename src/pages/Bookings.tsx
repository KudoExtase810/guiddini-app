import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    CalendarRemove01Icon,
    Ticket01Icon,
    UserGroupIcon,
} from "@hugeicons/core-free-icons";

import { BookingStatusChip } from "@/components/BookingStatusChip";
import { EmptyState } from "@/components/EmptyState";
import { Screen, ScreenTitle } from "@/components/layout/Screen";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/useSession";
import { coverImage, formatPrice, formatShortDate } from "@/lib/format";
import { wilayaName } from "@/lib/wilayas";
import { cancelBooking, getMyBookings } from "@/services/booking";
import type { Booking } from "@/types/api";

function BookingCard({
    booking,
    onCancel,
}: {
    booking: Booking;
    onCancel: (booking: Booking) => void;
}) {
    const { t } = useTranslation();
    const cover = coverImage(booking.activity.media);
    const cancellable =
        booking.status === "PENDING" || booking.status === "CONFIRMED";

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
                        {wilayaName(booking.activity.wilaya)} ·{" "}
                        {formatShortDate(booking.date)}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <HugeiconsIcon
                            icon={UserGroupIcon}
                            strokeWidth={2}
                            className="size-3"
                        />
                        {t("bookings.guests", { count: booking.guests })}
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold">
                    {formatPrice(booking.totalPrice)}
                </span>
                <div className="flex gap-2">
                    {cancellable ? (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onCancel(booking)}
                        >
                            {t("bookings.cancel")}
                        </Button>
                    ) : null}
                    <Button size="sm" variant="secondary" asChild>
                        <Link to={`/activity/${booking.activity.id}`}>
                            {t("common.seeAll")}
                        </Link>
                    </Button>
                </div>
            </div>
        </article>
    );
}

export default function Bookings() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { user } = useSession();
    const queryClient = useQueryClient();
    const [toCancel, setToCancel] = useState<Booking | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ["myBookings"],
        queryFn: () => getMyBookings(),
        enabled: !!user,
    });

    const cancelMutation = useMutation({
        mutationFn: (id: string) => cancelBooking(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["myBookings"] });
            toast.success(t("bookings.cancelled"));
        },
        onError: () => toast.error(t("bookings.cancelFailed")),
        onSettled: () => setToCancel(null),
    });

    if (!user) {
        return (
            <Screen withDock>
                <ScreenTitle>{t("bookings.title")}</ScreenTitle>
                <div className="flex flex-1 items-center justify-center">
                    <EmptyState
                        icon={
                            <HugeiconsIcon
                                icon={Ticket01Icon}
                                strokeWidth={2}
                                className="size-6"
                            />
                        }
                        title={t("bookings.signInTitle")}
                        body={t("bookings.signInBody")}
                        action={
                            <Button onClick={() => navigate("/sign-in")}>
                                {t("common.signIn")}
                            </Button>
                        }
                    />
                </div>
            </Screen>
        );
    }

    const bookings = data?.docs ?? [];

    return (
        <Screen withDock>
            <ScreenTitle>{t("bookings.title")}</ScreenTitle>

            {isLoading ? (
                <div className="flex flex-col gap-3 px-5">
                    {[0, 1, 2].map((i) => (
                        <Skeleton key={i} className="h-36 rounded-3xl" />
                    ))}
                </div>
            ) : bookings.length === 0 ? (
                <div className="flex flex-1 items-center justify-center">
                    <EmptyState
                        icon={
                            <HugeiconsIcon
                                icon={CalendarRemove01Icon}
                                strokeWidth={2}
                                className="size-6"
                            />
                        }
                        title={t("bookings.emptyTitle")}
                        body={t("bookings.emptyBody")}
                        action={
                            <Button onClick={() => navigate("/explore")}>
                                {t("bookings.exploreCta")}
                            </Button>
                        }
                    />
                </div>
            ) : (
                <div className="flex flex-col gap-3 px-5">
                    {bookings.map((booking) => (
                        <BookingCard
                            key={booking.id}
                            booking={booking}
                            onCancel={setToCancel}
                        />
                    ))}
                </div>
            )}

            <AlertDialog
                open={!!toCancel}
                onOpenChange={(open) => !open && setToCancel(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {t("bookings.cancelTitle")}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t("bookings.cancelBody")}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {t("bookings.keep")}
                        </AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            disabled={cancelMutation.isPending}
                            onClick={(event) => {
                                event.preventDefault();
                                if (toCancel)
                                    cancelMutation.mutate(toCancel.id);
                            }}
                        >
                            {t("bookings.confirmCancel")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Screen>
    );
}
