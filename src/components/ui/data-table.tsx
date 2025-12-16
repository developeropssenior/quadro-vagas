/**
 * Componente Data Table conforme SDS PRD PARTE 6
 * Tabela com estilo SDS: header #F8F9FA, rows alternadas, hover, toolbar, paginação
 * Otimizado com React.memo para melhor performance
 */

import { ReactNode, memo, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Input } from './input';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render?: (item: T) => ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  searchPlaceholder?: string;
  toolbarActions?: ReactNode;
  onSearch?: (query: string) => void;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
  };
  className?: string;
  emptyMessage?: string;
}

function DataTableComponent<T extends Record<string, any>>({
  data,
  columns,
  searchPlaceholder = 'Buscar...',
  toolbarActions,
  onSearch,
  pagination,
  className,
  emptyMessage = 'Nenhum registro encontrado',
}: DataTableProps<T>) {
  const totalPages = useMemo(
    () => (pagination ? Math.ceil(pagination.total / pagination.pageSize) : 1),
    [pagination]
  );

  // Memoize paginated data to avoid recalculating on every render
  const paginatedData = useMemo(() => {
    if (!pagination) return data;
    const start = (pagination.page - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return data.slice(start, end);
  }, [data, pagination]);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Toolbar */}
      {(onSearch || toolbarActions) && (
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          {onSearch && (
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#999999] pointer-events-none" />
              <Input
                type="search"
                placeholder={searchPlaceholder}
                onChange={(e) => onSearch(e.target.value)}
                className="pl-9 h-9 border-[#E0E0E0]"
              />
            </div>
          )}
          {toolbarActions && (
            <div className="flex items-center gap-2">
              {toolbarActions}
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="border border-[#E0E0E0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#F8F9FA] border-b-2 border-[#E0E0E0]">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={cn(
                      'px-4 py-3 text-left text-sm font-semibold text-[#333333]',
                      column.className
                    )}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-12 text-center text-sm text-[#999999]"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, index) => {
                  const actualIndex = pagination 
                    ? (pagination.page - 1) * pagination.pageSize + index 
                    : index;
                  return (
                    <TableRowMemo
                      key={pagination ? `${pagination.page}-${index}` : index}
                      item={item}
                      columns={columns}
                      index={actualIndex}
                    />
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#999999]">
          <div className="flex items-center gap-2">
            <span>
              Página {pagination.page} de {totalPages}
            </span>
            {pagination.onPageSizeChange && (
              <select
                value={pagination.pageSize}
                onChange={(e) => pagination.onPageSizeChange?.(Number(e.target.value))}
                className="ml-2 px-2 py-1 border border-[#E0E0E0] rounded text-[#333333] bg-white"
              >
                <option value={10}>10 por página</option>
                <option value={25}>25 por página</option>
                <option value={50}>50 por página</option>
                <option value={100}>100 por página</option>
              </select>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="h-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-2">
              {pagination.page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page >= totalPages}
              className="h-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// Memoized table row component to prevent unnecessary re-renders
function TableRowMemoComponent<T extends Record<string, any>>({
  item,
  columns,
  index,
}: {
  item: T;
  columns: DataTableColumn<T>[];
  index: number;
}) {
  return (
    <tr
      className={cn(
        'border-b border-[#E0E0E0] transition-colors duration-200',
        index % 2 === 0 ? 'bg-white' : 'bg-[#F8F9FA]',
        'hover:bg-[#F0F0F0]'
      )}
    >
      {columns.map((column) => (
        <td
          key={column.key}
          className={cn('px-4 py-3 text-sm text-[#333333]', column.className)}
        >
          {column.render
            ? column.render(item)
            : (item[column.key] as ReactNode)}
        </td>
      ))}
    </tr>
  );
}

const TableRowMemo = memo(TableRowMemoComponent) as typeof TableRowMemoComponent;
TableRowMemo.displayName = 'TableRowMemo';

// Export memoized DataTable component
export const DataTable = memo(DataTableComponent) as typeof DataTableComponent;
DataTable.displayName = 'DataTable';

