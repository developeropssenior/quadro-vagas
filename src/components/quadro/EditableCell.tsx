/**
 * Componente de Célula Editável Inline
 * Para edição de Vagas Previstas na tabela
 */

import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Loader2, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface EditableCellProps {
  value: number;
  onSave: (newValue: number) => Promise<void>;
  maxValue?: number;
  disabled?: boolean;
  className?: string;
}

export function EditableCell({
  value,
  onSave,
  maxValue = 9999,
  disabled = false,
  className,
}: EditableCellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value.toString());
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleClick = () => {
    if (!disabled) {
      setIsEditing(true);
      setEditValue(value.toString());
      setError(null);
    }
  };

  const validate = (val: string): string | null => {
    const numValue = parseInt(val, 10);

    if (val === '' || isNaN(numValue)) {
      return 'Digite apenas números inteiros';
    }

    if (numValue < 0) {
      return 'Vagas Previstas não pode ser negativo';
    }

    if (numValue > maxValue) {
      return `Valor máximo: ${maxValue}`;
    }

    if (val.includes('.') || val.includes(',')) {
      return 'Vagas Previstas deve ser um número inteiro';
    }

    return null;
  };

  const handleSave = async () => {
    const validationError = validate(editValue);
    if (validationError) {
      setError(validationError);
      toast({
        title: 'Erro de validação',
        description: validationError,
        variant: 'destructive',
      });
      return;
    }

    const newValue = parseInt(editValue, 10);
    if (newValue === value) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await onSave(newValue);
      setIsEditing(false);
      toast({
        title: 'Sucesso',
        description: 'Vagas Previstas atualizadas com sucesso',
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao salvar';
      setError(errorMessage);
      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditValue(value.toString());
    setError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      handleSave();
    }
  };

  if (isEditing) {
    return (
      <div className="relative">
        <Input
          ref={inputRef}
          type="number"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          className={cn(
            'w-20 text-center font-medium',
            error && 'border-danger focus-visible:ring-danger',
            isSaving && 'border-warning',
            !error && !isSaving && 'border-primary',
            className
          )}
          disabled={isSaving}
          min={0}
          max={maxValue}
        />
        {isSaving && (
          <Loader2 className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-warning" />
        )}
        {error && (
          <div className="absolute top-full left-0 mt-1 text-xs text-danger whitespace-nowrap z-10 bg-background border border-danger rounded p-1">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      className={cn(
        'text-center font-medium cursor-pointer hover:bg-muted/50 rounded px-2 py-1 transition-colors',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
      title={disabled ? 'Você não tem permissão para editar' : 'Clique para editar'}
    >
      {value}
    </div>
  );
}

