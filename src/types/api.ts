// Mirrors the response shapes coming from guiddini-api. If you change a
// schema there, update the type here. Kept manual on purpose so the frontend
// doesn't depend on the backend package.

export type MediaType = "IMAGE" | "VIDEO";

export type Media = {
    id: number;
    url: string;
    type: MediaType;
};

export type Category = {
    id: number;
    label: string;
};

export type ActivityUser = {
    id: string;
    name: string;
    image: string | null;
};

export type Review = {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    user: ActivityUser;
};

/** Card-shape activity (list responses). */
export type ActivityCard = {
    id: string;
    title: string;
    price: number;
    averageRating: number;
    wilaya: string;
    createdAt: string;
    categoryId: number;
    category: Category;
    user: ActivityUser;
    media: Media[];
};

/** Detail-shape activity (single fetch). */
export type ActivityDetail = ActivityCard & {
    description: string;
    reviews: Review[];
};

export type Pagination = {
    totalDocs: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
};

export type Paginated<T> = { docs: T[]; pagination: Pagination };

export type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";

export type Booking = {
    id: string;
    date: string;
    guests: number;
    totalPrice: number;
    notes: string | null;
    status: BookingStatus;
    createdAt: string;
    activity: {
        id: string;
        title: string;
        wilaya: string;
        price: number;
        user: ActivityUser;
        media: Media[];
    };
    user: ActivityUser;
};

export type Provider = {
    id: string;
    name: string;
    image: string | null;
    role: "PROVIDER";
    createdAt: string;
    averageRating: number;
    reviewsCount: number;
    activitiesCount: number;
    activities: ActivityCard[];
};

export type HomeFeed = {
    available: ActivityCard[];
    featured: ActivityCard[];
};

export type UserRole = "ADMIN" | "PROVIDER" | "CLIENT";

export type SessionUser = {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: UserRole;
};
