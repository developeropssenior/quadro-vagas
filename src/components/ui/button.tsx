import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  // SDS Button Base Styles - PRD PARTE 6
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded text-sm font-semibold",
  "transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E90FF] focus-visible:ring-offset-2",
  "disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Primary: Background #1E90FF, Color #FFF
        default: "bg-[#1E90FF] text-white hover:bg-[#0D72CC] hover:shadow-[0_2px_8px_rgba(30,144,255,0.3)]",
        // Danger: Background #DC3545, Color #FFF
        destructive: "bg-[#DC3545] text-white hover:bg-[#C82333] hover:shadow-[0_2px_8px_rgba(220,53,69,0.3)]",
        // Outline: Background transparent, Color #333, border 1px #E0E0E0
        outline: "border border-[#E0E0E0] bg-transparent text-[#333333] hover:bg-[#F8F9FA]",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-[#F0F0F0] hover:text-[#333333]",
        link: "text-[#1E90FF] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-auto px-4 py-2",
        sm: "h-auto px-3 py-1.5 text-xs",
        lg: "h-auto px-8 py-3",
        icon: "h-8 w-8 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
