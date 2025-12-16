import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // SDS Input Styles - PRD PARTE 6
          "flex h-auto w-full rounded border bg-white px-3 py-2 text-sm",
          "border-[#E0E0E0] transition-all duration-200",
          "placeholder:text-[#999999] placeholder:italic",
          "focus-visible:outline-none focus-visible:border-2 focus-visible:border-[#1E90FF] focus-visible:ring-2 focus-visible:ring-[#1E90FF]/20",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[#F8F9FA]",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#333333]",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
