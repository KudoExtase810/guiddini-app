import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils/index";

/**
 * The pill used for categories, filters and booking status.
 *
 * shadcn's Badge is a display-only span; a large part of this app's chips are
 * tappable (category → explore, filter → clear), so this carries its own
 * press affordance and renders a <button> whenever an onClick is supplied.
 * Variants mirror the HeroUI chip the native app uses, so ported screens keep
 * the same vocabulary.
 */
const chipVariants = cva(
    "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-full border font-medium whitespace-nowrap transition-colors select-none [&>svg]:pointer-events-none [&>svg]:shrink-0",
    {
        variants: {
            variant: {
                solid: "border-transparent",
                soft: "border-transparent",
                outline: "bg-transparent",
            },
            color: {
                primary: "",
                default: "",
                success: "",
                warning: "",
                danger: "",
            },
            size: {
                sm: "h-6 px-2.5 text-[11px] [&>svg]:size-3",
                md: "h-7 px-3 text-xs [&>svg]:size-3.5",
                lg: "h-9 px-4 text-sm [&>svg]:size-4",
            },
            interactive: {
                true: "cursor-pointer active:scale-[0.97]",
                false: "",
            },
        },
        compoundVariants: [
            // Solid
            {
                variant: "solid",
                color: "primary",
                class: "bg-primary text-primary-foreground",
            },
            {
                variant: "solid",
                color: "default",
                class: "bg-secondary text-secondary-foreground",
            },
            {
                variant: "solid",
                color: "success",
                class: "bg-success text-white",
            },
            {
                variant: "solid",
                color: "warning",
                class: "bg-warning text-white",
            },
            {
                variant: "solid",
                color: "danger",
                class: "bg-destructive text-destructive-foreground",
            },
            // Soft — tinted background, saturated text
            {
                variant: "soft",
                color: "primary",
                class: "bg-primary-soft text-primary-soft-foreground",
            },
            {
                variant: "soft",
                color: "default",
                class: "bg-secondary text-muted-foreground",
            },
            {
                variant: "soft",
                color: "success",
                class: "bg-success/12 text-success",
            },
            {
                variant: "soft",
                color: "warning",
                class: "bg-warning/15 text-warning",
            },
            {
                variant: "soft",
                color: "danger",
                class: "bg-destructive/12 text-destructive",
            },
            // Outline
            {
                variant: "outline",
                color: "primary",
                class: "border-primary text-primary",
            },
            {
                variant: "outline",
                color: "default",
                class: "border-border text-foreground",
            },
            {
                variant: "outline",
                color: "success",
                class: "border-success/40 text-success",
            },
            {
                variant: "outline",
                color: "warning",
                class: "border-warning/40 text-warning",
            },
            {
                variant: "outline",
                color: "danger",
                class: "border-destructive/40 text-destructive",
            },
        ],
        defaultVariants: {
            variant: "soft",
            color: "default",
            size: "md",
            interactive: false,
        },
    },
);

export type ChipProps = Omit<React.ComponentProps<"button">, "color"> &
    Omit<VariantProps<typeof chipVariants>, "interactive">;

function Chip({
    className,
    variant,
    color,
    size,
    onClick,
    type = "button",
    ...props
}: ChipProps) {
    const interactive = !!onClick;
    const classes = cn(
        chipVariants({ variant, color, size, interactive }),
        className,
    );

    if (!interactive) {
        // Non-tappable chips are labels, not controls — a <span> keeps them
        // out of the tab order and off screen readers' control list.
        const { disabled: _disabled, ...rest } =
            props as React.ComponentProps<"button">;
        return (
            <span
                data-slot="chip"
                className={classes}
                {...(rest as React.ComponentProps<"span">)}
            />
        );
    }

    return (
        <button
            data-slot="chip"
            type={type}
            onClick={onClick}
            className={classes}
            {...props}
        />
    );
}

export { Chip, chipVariants };
