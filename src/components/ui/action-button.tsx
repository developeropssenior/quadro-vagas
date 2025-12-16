/**
 * Componente Action Button conforme SDS PRD PARTE 6
 * Botões circulares 32x32px com hover tooltip para ações em tabelas
 */

import { ReactNode } from 'react';
import { Button } from './button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';
import { cn } from '@/lib/utils';

export interface ActionButtonProps {
  icon: ReactNode;
  onClick: () => void;
  label: string;
  variant?: 'default' | 'primary' | 'success' | 'danger' | 'warning';
  disabled?: boolean;
  className?: string;
}

const variantStyles = {
  default: 'hover:bg-[#F0F0F0] text-[#333333]',
  primary: 'hover:bg-[#1E90FF] hover:text-white text-[#1E90FF]',
  success: 'hover:bg-[#28A745] hover:text-white text-[#28A745]',
  danger: 'hover:bg-[#DC3545] hover:text-white text-[#DC3545]',
  warning: 'hover:bg-[#FFC107] hover:text-white text-[#FFC107]',
};

export function ActionButton({
  icon,
  onClick,
  label,
  variant = 'default',
  disabled = false,
  className,
}: ActionButtonProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClick}
            disabled={disabled}
            className={cn(
              'h-8 w-8 rounded-full transition-all duration-200',
              'hover:shadow-[0_2px_4px_rgba(0,0,0,0.1)]',
              variantStyles[variant],
              className
            )}
            aria-label={label}
          >
            {icon}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{label}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

