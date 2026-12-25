import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface ScreenProps {
    children: ReactNode;
    className?: string;
    /**
     * Tab screens sit above the dock and need to clear it. Stack screens
     * (detail, forms, the booking flow) cover it, so they don't.
     */
    withDock?: boolean;
    /** Screens whose first element is full-bleed art opt out of top padding. */
    edgeToEdge?: boolean;
}

/**
 * Every route's outermost element. Owns the two things every screen needs and
 * nothing else: clearing the status bar / home indicator (Capacitor hands us
 * the full screen — see capacitor.config.ts) and clearing the tab bar.
 */
export function Screen({
    children,
    className,
    withDock = false,
    edgeToEdge = false,
}: ScreenProps) {
    return (
        <div
            className={cn(
                "flex min-h-svh flex-col bg-background",
                !edgeToEdge && "pt-safe",
                withDock ? "pb-dock" : "pb-safe",
                className,
            )}
        >
            {children}
        </div>
    );
}

interface ScreenTitleProps {
    children: ReactNode;
    className?: string;
}

/** The plain h1 that opens each tab screen. */
export function ScreenTitle({ children, className }: ScreenTitleProps) {
    return (
        <div className={cn("px-5 pt-3 pb-3", className)}>
            <h1 className="text-2xl font-bold">{children}</h1>
        </div>
    );
}

/**
 * Horizontal carousel strip. Replaces the native app's horizontal FlatList —
 * an overflow container with the scrollbar hidden and touch momentum on.
 */
export function HScroll({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return <div className={cn("h-scroll gap-3 px-5", className)}>{children}</div>;
}
