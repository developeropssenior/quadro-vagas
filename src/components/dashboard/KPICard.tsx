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
}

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
}: KPICardProps) {
  return (
    <div className="bg-card rounded-xl border border-border p-5 shadow-sds-low hover:shadow-sds-medium transition-shadow animate-fade-in">
      <div className="flex items-start justify-between mb-3">
        <span className="text-sm font-medium text-muted-foreground">{title}</span>
        {Icon && (
          <div className={cn("p-2 rounded-lg", statusStyles[status])}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl lg:text-3xl font-bold text-foreground">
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
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        )}
        
        {statusLabel && (
          <span
            className={cn(
              "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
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
