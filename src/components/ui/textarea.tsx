import * as React from "react";

import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        // SDS Textarea Styles - PRD PARTE 6
        "flex min-h-[80px] w-full rounded border bg-white px-3 py-2 text-sm",
        "border-[#E0E0E0] transition-all duration-200",
        "placeholder:text-[#999999] placeholder:italic",
        "focus-visible:outline-none focus-visible:border-2 focus-visible:border-[#1E90FF] focus-visible:ring-2 focus-visible:ring-[#1E90FF]/20",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[#F8F9FA]",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
