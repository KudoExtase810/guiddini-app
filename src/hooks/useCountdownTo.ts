import { useEffect, useState } from "react";

function secondsUntil(deadline: number): number {
    if (!deadline) return 0;
    return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}

/**
 * Seconds remaining until an absolute timestamp.
 *
 * Deliberately not a "count down from N" hook: this runs on a screen the user
 * leaves and comes back to, and a hook that restarts at N on every mount would
 * hand out a fresh 60-second wait each time the app is resumed. Deriving from
 * a deadline means the timer keeps running while the app is backgrounded, and
 * the WebView being torn down costs nothing as long as the deadline is stored.
 */
export function useCountdownTo(deadline: number): number {
    const [remaining, setRemaining] = useState(() => secondsUntil(deadline));

    useEffect(() => {
        setRemaining(secondsUntil(deadline));
        if (!deadline || deadline <= Date.now()) return;

        const timer = setInterval(() => {
            const next = secondsUntil(deadline);
            setRemaining(next);
            if (next === 0) clearInterval(timer);
        }, 1000);

        return () => clearInterval(timer);
    }, [deadline]);

    return remaining;
}
