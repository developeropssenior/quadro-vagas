/**
 * Serviço para exportação de dados (Excel, PDF, CSV)
 */

import * as XLSX from 'xlsx';
import { addExcelWatermark, addPDFWatermark, addTextWatermark, generateWatermarkMetadata } from '@/lib/watermark';
import { detectSensitiveData } from '@/lib/dlp';

export type ExportFormat = 'excel' | 'pdf' | 'csv';

export interface ExportOptions {
  filename?: string;
  sheetName?: string;
  userId?: string;
  userName?: string;
  addWatermark?: boolean;
}

export const exportService = {
  /**
   * Exporta dados para Excel (XLSX)
   */
  async exportToExcel(
    data: Record<string, unknown>[],
    options: ExportOptions = {}
  ): Promise<void> {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, options.sheetName || 'Sheet1');

    // Adicionar watermark se necessário
    if (options.addWatermark && options.userId) {
      const hasSensitiveData = detectSensitiveData(data).hasSensitiveData;
      if (hasSensitiveData) {
        const metadata = generateWatermarkMetadata(options.userId, options.userName);
        addExcelWatermark(workbook, metadata);
      }
    }

    const filename = options.filename || `export_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, filename);
  },

  /**
   * Exporta dados para CSV
   */
  async exportToCSV(
    data: Record<string, unknown>[],
    options: ExportOptions = {}
  ): Promise<void> {
    if (data.length === 0) {
      throw new Error('Nenhum dado para exportar');
    }

    // Obter cabeçalhos
    const headers = Object.keys(data[0]);
    
    // Criar linhas CSV
    const csvRows = [
      headers.join(','),
      ...data.map(row =>
        headers.map(header => {
          const value = row[header];
          // Escapar valores que contêm vírgulas ou aspas
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value ?? '';
        }).join(',')
      ),
    ];

    let csvContent = csvRows.join('\n');

    // Adicionar watermark se necessário
    if (options.addWatermark && options.userId) {
      const hasSensitiveData = detectSensitiveData(data).hasSensitiveData;
      if (hasSensitiveData) {
        const metadata = generateWatermarkMetadata(options.userId, options.userName);
        csvContent = addTextWatermark(csvContent, metadata);
      }
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', options.filename || `export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  /**
   * Exporta dados para PDF (usando jsPDF)
   */
  async exportToPDF(
    data: Record<string, unknown>[],
    columns: string[],
    options: ExportOptions = {}
  ): Promise<void> {
    // Importação dinâmica do jsPDF
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();

    // Adicionar título
    doc.setFontSize(16);
    doc.text(options.filename || 'Relatório', 14, 15);

    // Preparar dados da tabela
    const tableData = data.map(row =>
      columns.map(col => String(row[col] || ''))
    );

    // Adicionar tabela (método básico - pode ser melhorado com autoTable)
    let y = 25;
    const lineHeight = 7;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 14;
    const maxWidth = doc.internal.pageSize.width - 2 * margin;

    // Cabeçalhos
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    const colWidth = maxWidth / columns.length;
    columns.forEach((col, index) => {
      doc.text(col, margin + index * colWidth, y);
    });

    y += lineHeight;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, margin + maxWidth, y);
    y += lineHeight;

    // Dados
    doc.setFont(undefined, 'normal');
    tableData.forEach((row) => {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = 15;
      }

      row.forEach((cell, index) => {
        const text = String(cell).substring(0, 20); // Limitar tamanho
        doc.text(text, margin + index * colWidth, y);
      });

      y += lineHeight;
    });

    // Adicionar watermark se necessário
    if (options.addWatermark && options.userId) {
      const hasSensitiveData = detectSensitiveData(data).hasSensitiveData;
      if (hasSensitiveData) {
        const metadata = generateWatermarkMetadata(options.userId, options.userName);
        await addPDFWatermark(doc, metadata);
      }
    }

    const filename = options.filename || `export_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);
  },

  /**
   * Exporta dados no formato especificado
   */
  async export(
    data: Record<string, unknown>[],
    format: ExportFormat,
    columns: string[],
    options: ExportOptions = {}
  ): Promise<void> {
    switch (format) {
      case 'excel':
        await this.exportToExcel(data, options);
        break;
      case 'csv':
        await this.exportToCSV(data, options);
        break;
      case 'pdf':
        await this.exportToPDF(data, columns, options);
        break;
      default:
        throw new Error(`Formato de exportação não suportado: ${format}`);
    }
  },
};

