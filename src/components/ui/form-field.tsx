/**
 * Componente Form Field conforme SDS PRD PARTE 6
 * Campo de formulário com label, focus states, error states
 */

import { ReactNode, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Label } from './label';

export interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  as?: 'input' | 'textarea' | 'select';
  children?: ReactNode; // Para select
}

export function FormField({
  label,
  error,
  helperText,
  required,
  as = 'input',
  className,
  children,
  ...props
}: FormFieldProps) {
  const inputId = props.id || `field-${label?.toLowerCase().replace(/\s+/g, '-')}`;
  const hasError = !!error;

  const inputClasses = cn(
    'w-full px-3 py-2 border rounded text-sm font-sans',
    'transition-all duration-200',
    'placeholder:text-[#999999] placeholder:italic',
    hasError
      ? 'border-2 border-[#DC3545] focus:border-[#DC3545] focus:ring-2 focus:ring-[#DC3545]/20'
      : 'border-[#E0E0E0] focus:border-2 focus:border-[#1E90FF] focus:outline-none focus:ring-2 focus:ring-[#1E90FF]/20',
    className
  );

  return (
    <div className="mb-4">
      {label && (
        <Label
          htmlFor={inputId}
          className="block text-xs font-semibold mb-1 text-[#333333]"
        >
          {label}
          {required && <span className="text-[#DC3545] ml-1">*</span>}
        </Label>
      )}

      {as === 'textarea' ? (
        <textarea
          id={inputId}
          className={inputClasses}
          {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : as === 'select' ? (
        <select
          id={inputId}
          className={inputClasses}
          {...(props as SelectHTMLAttributes<HTMLSelectElement>)}
        >
          {children}
        </select>
      ) : (
        <input
          id={inputId}
          className={inputClasses}
          {...props}
        />
      )}

      {error && (
        <p className="mt-1 text-xs text-[#DC3545]" role="alert">
          {error}
        </p>
      )}

      {helperText && !error && (
        <p className="mt-1 text-xs text-[#999999]">{helperText}</p>
      )}
    </div>
  );
}

