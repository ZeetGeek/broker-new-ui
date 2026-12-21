import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { Tailspin } from "ldrs/react";

import { cn } from "@/lib/utils";

import "ldrs/react/Tailspin.css";

const buttonVariants = cva(
    `
      group/button inline-flex shrink-0 items-center justify-center rounded-control
      border border-transparent bg-clip-padding text-control font-semibold whitespace-nowrap
      transition-all duration-160 ease-out outline-none select-none
      focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30
      active:not-aria-[haspopup]:translate-y-px active:not-aria-[haspopup]:scale-[0.97]
      disabled:pointer-events-none disabled:opacity-50
      aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20
      data-loading:pointer-events-none data-loading:opacity-80
      dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40
      [&_svg]:pointer-events-none [&_svg]:shrink-0
      [&_svg:not([class*='size-'])]:block-4 [&_svg:not([class*='size-'])]:inline-4
    `,
    {
        variants: {
            variant: {
                default: `bg-primary text-primary-foreground hover:bg-primary/80`,
                outline: `
                  border-border-warm bg-surface font-medium text-ink shadow-sm
                  transition-[background-color,border-color,box-shadow,color,transform] duration-250
                  hover:border-gray-300 hover:bg-gray-50 hover:text-ink
                  aria-expanded:border-gray-300 aria-expanded:bg-gray-50 aria-expanded:text-ink
                  motion-reduce:transition-none
                `,
                surface: `
                  border-border-warm bg-surface text-ink shadow-sm
                  hover:border-ink/25 hover:shadow-md
                  aria-expanded:border-ink/25 aria-expanded:shadow-md
                `,
                secondary: `
                  bg-secondary text-secondary-foreground
                  hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]
                  aria-expanded:bg-secondary aria-expanded:text-secondary-foreground
                `,
                ghost: `
                  hover:bg-muted hover:text-foreground
                  aria-expanded:bg-muted aria-expanded:text-foreground
                  dark:hover:bg-muted/50
                `,
                destructive: `
                  bg-danger text-white shadow-danger-glow-soft
                  hover:bg-danger/90
                  focus-visible:border-danger/40 focus-visible:ring-danger/20
                  disabled:shadow-none
                `,
                link: `text-primary underline-offset-4 hover:underline`,
                accent: `bg-brand text-surface shadow-brand-glow-soft hover:bg-brand/85 disabled:shadow-none`,
                highlight: `bg-highlight text-highlight-ink hover:bg-highlight/85`,
                "highlight-outline": `
                  border-highlight bg-brand-ink/30 text-highlight backdrop-blur-md
                  hover:bg-highlight/10
                `,
                "outline-dark": `border-ink-muted bg-transparent text-ink hover:bg-canvas/40`,
            },
            size: {
                default: `
                  touch-target gap-1.5 px-3 block-control-md inline-auto min-inline-control-md
                  has-data-[icon=inline-end]:pe-2.5
                  has-data-[icon=inline-start]:ps-2.5
                `,
                xs: `
                  gap-1 px-2.5 block-control-xs inline-auto min-inline-control-xs
                  has-data-[icon=inline-end]:pe-2
                  has-data-[icon=inline-start]:ps-2
                  [&_svg:not([class*='size-'])]:block-3 [&_svg:not([class*='size-'])]:inline-3
                `,
                sm: `
                  gap-1 px-3 [--control-font-size:calc(0.8125rem/var(--layout-font-scale))] block-control-sm inline-auto
                  min-inline-control-sm
                  has-data-[icon=inline-end]:pe-2
                  has-data-[icon=inline-start]:ps-2
                `,
                md: `
                  touch-target gap-1.5 px-4 block-control-lg inline-auto min-inline-control-lg
                  has-data-[icon=inline-end]:pe-3
                  has-data-[icon=inline-start]:ps-3
                `,
                lg: `
                  gap-1.5 px-5 block-control-xl inline-auto min-inline-control-xl
                  has-data-[icon=inline-end]:pe-4
                  has-data-[icon=inline-start]:ps-4
                `,
                icon: `touch-target block-control-md inline-control-md`,
                "icon-xs": `
                  block-control-xs inline-control-xs
                  [&_svg:not([class*='size-'])]:block-3 [&_svg:not([class*='size-'])]:inline-3
                `,
                "icon-sm": `block-control-sm inline-control-sm`,
                "icon-md": `touch-target block-control-lg inline-control-lg`,
                "icon-lg": `block-control-xl inline-control-xl`,
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);

function ButtonSpinner({ className }: { className?: string }) {
    return (
        <span className={cn("inline-flex shrink-0 block-4 inline-4", className)} aria-hidden="true">
            <Tailspin size="16" stroke="2" speed="0.9" color="currentColor" />
        </span>
    );
}

function Button({
    className,
    variant = "default",
    size = "default",
    loading = false,
    disabled,
    children,
    ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants> & { loading?: boolean }) {
    return (
        <ButtonPrimitive
            data-slot="button"
            data-loading={loading || undefined}
            disabled={disabled ?? loading}
            aria-busy={loading || undefined}
            className={cn(buttonVariants({ variant, size, className }))}
            {...props}
        >
            {loading && <ButtonSpinner />}
            {children}
        </ButtonPrimitive>
    );
}

export { Button, buttonVariants };
