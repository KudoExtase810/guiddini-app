import { api } from "@/lib/axios";
import type { Booking, BookingStatus, Paginated } from "@/types/api";

export type CreateBookingPayload = {
    activityId: string;
    date: string;
    guests: number;
    notes?: string;
};

export type BookingsQuery = {
    page?: number;
    pageSize?: number;
    status?: BookingStatus;
};

export async function createBooking(
    payload: CreateBookingPayload,
): Promise<Booking> {
    const { data } = await api.post<Booking>("/bookings", payload);
    return data;
}

export async function getMyBookings(
    query: BookingsQuery = {},
): Promise<Paginated<Booking>> {
    const { data } = await api.get<Paginated<Booking>>("/bookings/me", {
        params: query,
    });
    return data;
}

export async function cancelBooking(id: string): Promise<Booking> {
    const { data } = await api.patch<Booking>(`/bookings/${id}/cancel`);
    return data;
}

/** Bookings customers made on the signed-in provider's own activities. */
export async function getIncomingBookings(
    query: BookingsQuery = {},
): Promise<Paginated<Booking>> {
    const { data } = await api.get<Paginated<Booking>>("/bookings/incoming", {
        params: query,
    });
    return data;
}

export async function confirmBooking(id: string): Promise<Booking> {
    const { data } = await api.patch<Booking>(`/bookings/${id}/confirm`);
    return data;
}
