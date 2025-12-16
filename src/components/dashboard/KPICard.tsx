import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string;
  subtitle?: string;
  status?: "success" | "warning" | "danger" | "info" | "neutral";
  statusLabel?: string;
  icon?: LucideIcon;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
  };
  onClick?: () => void;
  clickable?: boolean;
}

// SDS Border-left colors (4px)
const statusBorderColors = {
  success: "border-l-[#28A745]",
  warning: "border-l-[#FFC107]",
  danger: "border-l-[#DC3545]",
  info: "border-l-[#1E90FF]",
  neutral: "border-l-[#6C757D]",
};

const statusStyles = {
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/20",
  danger: "bg-danger/10 text-danger border-danger/20",
  info: "bg-info/10 text-info border-info/20",
  neutral: "bg-muted text-muted-foreground border-border",
};

const statusBadgeStyles = {
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  danger: "bg-danger text-danger-foreground",
  info: "bg-info text-info-foreground",
  neutral: "bg-muted-foreground text-background",
};

export function KPICard({
  title,
  value,
  subtitle,
  status = "neutral",
  statusLabel,
  icon: Icon,
  trend,
  onClick,
  clickable = false,
}: KPICardProps) {
  const isClickable = clickable || !!onClick;
  
  return (
    <div 
      onClick={onClick}
      className={cn(
        "bg-white rounded-lg border-l-4 p-4 shadow-sds-low transition-all duration-300 animate-fade-in",
        isClickable && "cursor-pointer hover:shadow-sds-medium hover:-translate-y-0.5",
        !isClickable && "cursor-default",
        statusBorderColors[status]
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-semibold text-[#999999]">{title}</span>
        {Icon && (
          <div className={cn("p-2 rounded-lg", statusStyles[status])}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-[#333333]">
            {value}
          </span>
          {trend && (
            <span
              className={cn(
                "text-sm font-medium",
                trend.direction === "up" && "text-success",
                trend.direction === "down" && "text-danger",
                trend.direction === "neutral" && "text-muted-foreground"
              )}
            >
              {trend.direction === "up" && "↑"}
              {trend.direction === "down" && "↓"}
              {trend.value}
            </span>
          )}
        </div>
        
        {subtitle && (
          <p className="text-xs text-[#999999]">{subtitle}</p>
        )}
        
        {statusLabel && (
          <span
            className={cn(
              "inline-flex items-center px-2 py-1 rounded text-xs font-semibold",
              statusBadgeStyles[status]
            )}
          >
            {status === "success" && "✓ "}
            {status === "warning" && "⚠ "}
            {status === "danger" && "✕ "}
            {statusLabel}
          </span>
        )}
      </div>
    </div>
  );
}
