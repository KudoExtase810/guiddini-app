import { HugeiconsIcon } from "@hugeicons/react";
import { StarIcon } from "@hugeicons/core-free-icons";

import { cn } from "@/lib/utils";

interface StarRatingProps {
    value: number;
    className?: string;
}

export function StarRating({ value, className }: StarRatingProps) {
    const filled = Math.round(value);

    return (
        <div
            className={cn("flex items-center gap-0.5", className)}
            role="img"
            aria-label={`${value} / 5`}
        >
            {Array.from({ length: 5 }).map((_, i) => (
                <HugeiconsIcon
                    key={i}
                    icon={StarIcon}
                    strokeWidth={2}
                    className={cn(
                        "size-3.5",
                        i < filled
                            ? "fill-primary text-primary"
                            : "fill-border text-border",
                    )}
                />
            ))}
        </div>
    );
}
