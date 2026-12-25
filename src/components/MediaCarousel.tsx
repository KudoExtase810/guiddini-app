import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlayIcon } from "@hugeicons/core-free-icons";

import {
    Carousel,
    CarouselContent,
    CarouselItem,
    type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import type { Media } from "@/types/api";

interface MediaCarouselProps {
    media: Media[];
}

/**
 * Full-bleed paged gallery with dot indicators.
 *
 * Same primitive as the home rows, different behaviour: no `dragFree`, so each
 * swipe lands on exactly one photo the way a native pager does.
 */
export function MediaCarousel({ media }: MediaCarouselProps) {
    const [api, setApi] = useState<CarouselApi>();
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (!api) return;
        const onSelect = () => setIndex(api.selectedScrollSnap());
        onSelect();
        api.on("select", onSelect);
        return () => {
            api.off("select", onSelect);
        };
    }, [api]);

    return (
        <div className="relative aspect-[6/5] w-full bg-muted">
            <Carousel setApi={setApi} className="size-full" opts={{ loop: false }}>
                {/* No gutter on a full-bleed gallery: the default -ms-4 / ps-4
                    pairing would show a sliver of the next photo mid-swipe. */}
                <CarouselContent className="ms-0 size-full">
                    {media.map((item) => (
                        <CarouselItem key={item.id} className="ps-0 size-full">
                            {item.type === "IMAGE" ? (
                                <img
                                    src={item.url}
                                    alt=""
                                    className="size-full object-cover"
                                />
                            ) : (
                                <div className="flex size-full flex-col items-center justify-center gap-3 bg-black/80">
                                    <span className="flex size-16 items-center justify-center rounded-full bg-white/20">
                                        <HugeiconsIcon
                                            icon={PlayIcon}
                                            strokeWidth={2}
                                            className="size-7 fill-white text-white"
                                        />
                                    </span>
                                    <span className="text-xs text-white/70">
                                        Video
                                    </span>
                                </div>
                            )}
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>

            {media.length > 1 ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                    {media.map((item, i) => (
                        <span
                            key={item.id}
                            className={cn(
                                "h-1.5 rounded-full transition-all",
                                i === index
                                    ? "w-5 bg-white"
                                    : "w-1.5 bg-white/50",
                            )}
                        />
                    ))}
                </div>
            ) : null}
        </div>
    );
}
