/**
 * Componente Badge de Notificações
 * Exibe contador de notificações não lidas
 */

import { forwardRef } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUnreadNotifications } from '@/hooks/useNotifications';

interface NotificationBadgeProps {
  onClick?: () => void;
}

export const NotificationBadge = forwardRef<HTMLButtonElement, NotificationBadgeProps>(
  ({ onClick }, ref) => {
    const { data: unreadNotifications = [] } = useUnreadNotifications();
    const unreadCount = unreadNotifications.length;

    return (
      <Button ref={ref} variant="ghost" size="icon" className="relative" onClick={onClick}>
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-danger text-danger-foreground">
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>
    );
  }
);

NotificationBadge.displayName = 'NotificationBadge';

