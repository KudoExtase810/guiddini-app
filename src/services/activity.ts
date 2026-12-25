import { api } from "@/lib/axios";
import type {
    ActivityCard,
    ActivityDetail,
    HomeFeed,
    MediaType,
    Paginated,
} from "@/types/api";

export type ActivitySort = "recent" | "priceAsc" | "priceDesc" | "ratingDesc";

export type ActivitiesQuery = {
    q?: string;
    categoryId?: number | null;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    sort?: ActivitySort;
    page?: number;
    pageSize?: number;
    providerId?: string;
};

/** Drops empty values so the API never sees `?q=&categoryId=null`. */
function cleanParams(query: Record<string, unknown>): Record<string, unknown> {
    return Object.fromEntries(
        Object.entries(query).filter(
            ([, value]) => value !== undefined && value !== null && value !== "",
        ),
    );
}

export async function getActivities(
    query: ActivitiesQuery = {},
): Promise<Paginated<ActivityCard>> {
    const { data } = await api.get<Paginated<ActivityCard>>("/activities", {
        params: cleanParams(query),
    });
    return data;
}

export async function getActivity(id: string): Promise<ActivityDetail> {
    const { data } = await api.get<ActivityDetail>(`/activities/${id}`);
    return data;
}

export async function getHomeFeed(): Promise<HomeFeed> {
    const { data } = await api.get<HomeFeed>("/activities/home");
    return data;
}

export type CreateActivityPayload = {
    title: string;
    description: string;
    price: number;
    wilaya: string;
    categoryId: number;
    media: { url: string; type: MediaType }[];
};

/** Every field is optional — the API patches only what's sent. */
export type UpdateActivityPayload = Partial<CreateActivityPayload>;

export async function createActivity(
    payload: CreateActivityPayload,
): Promise<ActivityDetail> {
    const { data } = await api.post<ActivityDetail>("/activities", payload);
    return data;
}

export async function updateActivity(
    id: string,
    payload: UpdateActivityPayload,
): Promise<ActivityDetail> {
    const { data } = await api.put<ActivityDetail>(`/activities/${id}`, payload);
    return data;
}

export async function deleteActivity(id: string): Promise<void> {
    await api.delete(`/activities/${id}`);
}
