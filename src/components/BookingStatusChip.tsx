import { useTranslation } from "react-i18next";

import { Chip, type ChipProps } from "@/components/ui/chip";
import type { BookingStatus } from "@/types/api";

const STATUS_COLOR: Record<BookingStatus, ChipProps["color"]> = {
    PENDING: "warning",
    CONFIRMED: "success",
    CANCELLED: "danger",
    COMPLETED: "default",
};

export function BookingStatusChip({ status }: { status: BookingStatus }) {
    const { t } = useTranslation();

    return (
        <Chip size="sm" variant="soft" color={STATUS_COLOR[status]}>
            {t(`bookings.status.${status}`)}
        </Chip>
    );
}
