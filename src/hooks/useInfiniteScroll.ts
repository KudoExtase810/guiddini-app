import { useEffect, useRef } from "react";

/**
 * Replaces the native FlatList's `onEndReached`: a sentinel element parked
 * below the last row that asks for the next page when it scrolls into view.
 *
 * `rootMargin` fires it a screen early so the next page is usually already
 * in place by the time the user gets there.
 */
export function useInfiniteScroll<T extends HTMLElement = HTMLDivElement>(
    onLoadMore: () => void,
    enabled: boolean,
) {
    const sentinel = useRef<T>(null);
    // Kept in a ref so an inline arrow from the caller doesn't tear down and
    // rebuild the observer on every render.
    const handler = useRef(onLoadMore);
    handler.current = onLoadMore;

    useEffect(() => {
        const node = sentinel.current;
        if (!node || !enabled) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    handler.current();
                }
            },
            { rootMargin: "600px 0px" },
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [enabled]);

    return sentinel;
}
