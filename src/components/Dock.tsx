import type React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    Compass01Icon,
    Home01Icon,
    Ticket01Icon,
    UserIcon,
} from "@hugeicons/core-free-icons";

import { cn } from "@/lib/utils";

type DockItem = {
    icon: typeof Home01Icon;
    labelKey: string;
    href: string;
};

/**
 * Routes that own the whole screen. Anything pushed on top of a tab (detail,
 * booking flow, forms) hides the bar, the same way a native stack screen
 * covers the tab bar.
 */
export const noDockPathnames = [
    "/onboarding",
    "/sign-in",
    "/search",
    "/activity/",
    "/provider/",
    "/new-activity",
];

const dockItems: DockItem[] = [
    { icon: Home01Icon, labelKey: "tabs.home", href: "/" },
    { icon: Compass01Icon, labelKey: "tabs.explore", href: "/explore" },
    { icon: Ticket01Icon, labelKey: "tabs.bookings", href: "/bookings" },
    { icon: UserIcon, labelKey: "tabs.profile", href: "/profile" },
];

export default function Dock() {
    const { pathname } = useLocation();

    if (noDockPathnames.some((path) => pathname.startsWith(path))) {
        return null;
    }

    return (
        <nav className="fixed inset-x-0 bottom-0 z-50 select-none border-t border-border bg-card pb-safe shadow-surface">
            <div className="mx-auto flex h-16 max-w-md items-stretch justify-around px-2">
                {dockItems.map((item) => (
                    <DockIcon
                        key={item.href}
                        item={item}
                        isActive={pathname === item.href}
                    />
                ))}
            </div>
        </nav>
    );
}

interface DockIconProps {
    item: DockItem;
    isActive: boolean;
}

function DockIcon({ item, isActive }: DockIconProps) {
    const navigate = useNavigate();
    const { t } = useTranslation();

    // A 300ms click delay on a tab bar is the single most "webby" thing a
    // Capacitor app can do, so the press is committed on touchend and the
    // synthetic click that follows is suppressed.
    const go = (event: React.SyntheticEvent) => {
        event.preventDefault();
        if (!isActive) navigate(item.href);
    };

    return (
        <button
            type="button"
            onTouchEnd={go}
            onClick={(event) => {
                if (event.detail === 0 || !("ontouchstart" in window)) go(event);
            }}
            aria-current={isActive ? "page" : undefined}
            className="dock-item group relative flex w-16 flex-col items-center justify-center gap-0.5"
        >
            <motion.span
                initial={false}
                animate={{ scale: isActive ? 1.12 : 1 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
                className={cn(
                    "flex items-center justify-center",
                    isActive ? "text-primary" : "text-muted-foreground",
                )}
            >
                <HugeiconsIcon
                    icon={item.icon}
                    strokeWidth={isActive ? 2.4 : 2}
                    className="size-[22px]"
                />
            </motion.span>
            <span
                className={cn(
                    "text-[11px] font-semibold",
                    isActive ? "text-primary" : "text-muted-foreground",
                )}
            >
                {t(item.labelKey)}
            </span>
        </button>
    );
}
