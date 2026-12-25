import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    body?: string;
    action?: ReactNode;
    className?: string;
}

export function EmptyState({
    icon,
    title,
    body,
    action,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center gap-3 px-8 py-14 text-center",
                className,
            )}
        >
            {icon ? (
                <div className="mb-1 flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
                    {icon}
                </div>
            ) : null}
            <h2 className="text-lg font-semibold">{title}</h2>
            {body ? (
                <p className="text-sm text-muted-foreground">{body}</p>
            ) : null}
            {action ? <div className="mt-2">{action}</div> : null}
        </div>
    );
}
