/**
 * Componente Status Badge conforme SDS PRD PARTE 6
 * Badges de status com cores SDS exatas
 */

import { cn } from '@/lib/utils';

export type StatusBadgeVariant = 'aprovado' | 'pendente' | 'rejeitado' | 'em_processo';

export interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const statusStyles: Record<StatusBadgeVariant, { bg: string; text: string; icon?: string }> = {
  aprovado: {
    bg: '#D4EDDA',
    text: '#155724',
    icon: '✓',
  },
  pendente: {
    bg: '#FFF3CD',
    text: '#856404',
    icon: '⏳',
  },
  rejeitado: {
    bg: '#F8D7DA',
    text: '#721C24',
    icon: '❌',
  },
  em_processo: {
    bg: '#D1ECF1',
    text: '#0C5460',
    icon: '🔵',
  },
};

export function StatusBadge({ variant, children, className }: StatusBadgeProps) {
  const style = statusStyles[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-1 rounded text-xs font-semibold',
        className
      )}
      style={{
        backgroundColor: style.bg,
        color: style.text,
      }}
    >
      {style.icon && <span className="mr-1">{style.icon}</span>}
      {children}
    </span>
  );
}

