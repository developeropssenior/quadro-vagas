import { Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";

export function UserInfoPanel() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <header className="h-12 border-b border-border bg-card flex items-center justify-end px-4 lg:px-6 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        {/* User Info */}
        <div className="flex flex-col items-end text-right">
          <span className="text-sm font-medium text-foreground">
            {user.fullName}
          </span>
          <span className="text-xs text-muted-foreground">
            @{user.username}
          </span>
        </div>

        {/* Senior X Badge */}
        <Badge variant="outline" className="flex gap-1 text-xs">
          <Shield className="h-3 w-3" />
          Senior X
        </Badge>

        {/* Tenant Badge */}
        {user.tenantDomain && (
          <Badge variant="secondary" className="text-xs">
            {user.tenantDomain}
          </Badge>
        )}
      </div>
    </header>
  );
}
