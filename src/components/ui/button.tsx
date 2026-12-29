import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[4px] text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-brand text-white hover:bg-brand-ink",
        secondary:
          "border border-[var(--color-control-border)] bg-white text-foreground hover:border-brand hover:bg-tint hover:text-brand-deep",
        ghost: "text-brand-deep hover:bg-tint",
        midnight: "bg-midnight text-white hover:bg-violet-night",
        danger: "bg-terracotta text-white hover:opacity-90",
      },
      size: {
        default: "min-h-11 px-4",
        sm: "min-h-11 px-3 text-sm md:min-h-9",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
