/**
 * Watermark - Adição de marca d'água em relatórios exportados
 * Conforme PRD PARTE 8 - DLP Rule 3
 */

export interface WatermarkMetadata {
  user: string;
  userName?: string;
  timestamp: string;
  watermark: string;
}

/**
 * Adiciona watermark a conteúdo de texto (CSV, JSON)
 */
export function addTextWatermark(content: string, metadata: WatermarkMetadata): string {
  const watermarkText = `
---
WATERMARK - CONFIDENCIAL
Usuário: ${metadata.userName || metadata.user}
Data/Hora: ${new Date(metadata.timestamp).toLocaleString('pt-BR')}
${metadata.watermark}
---
`;

  return watermarkText + '\n' + content;
}

/**
 * Adiciona watermark a arquivo Excel usando XLSX
 */
export function addExcelWatermark(
  workbook: any,
  metadata: WatermarkMetadata
): void {
  // Adicionar metadata ao workbook
  if (!workbook.Props) {
    workbook.Props = {};
  }

  workbook.Props.Title = `${workbook.Props.Title || 'Relatório'} - ${metadata.watermark}`;
  workbook.Props.Author = metadata.userName || metadata.user;
  workbook.Props.CreatedDate = new Date(metadata.timestamp);

  // Adicionar comentário na primeira célula de cada sheet
  // Nota: XLSX não suporta comentários diretamente, então adicionamos como texto
  const sheetNames = workbook.SheetNames;
  sheetNames.forEach((sheetName: string) => {
    const sheet = workbook.Sheets[sheetName];
    if (sheet) {
      // Adicionar linha de watermark no início
      const watermarkCell = 'A1';
      if (!sheet[watermarkCell]) {
        sheet[watermarkCell] = {};
      }
      sheet[watermarkCell].v = `${metadata.watermark} - ${metadata.userName || metadata.user} - ${new Date(metadata.timestamp).toLocaleString('pt-BR')}`;
      sheet[watermarkCell].t = 's';
    }
  });
}

/**
 * Adiciona watermark a PDF usando jsPDF
 */
export async function addPDFWatermark(
  doc: any,
  metadata: WatermarkMetadata
): Promise<void> {
  const pages = doc.internal.pages;
  const pageCount = pages.length;

  // Adicionar watermark em cada página
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    // Configurar estilo de watermark
    doc.setGState(doc.GState({ opacity: 0.3 }));
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(40);
    doc.setFont(undefined, 'bold');

    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // Rotacionar e posicionar watermark
    doc.saveGraphicsState();
    doc.translate(pageWidth / 2, pageHeight / 2);
    doc.rotate(-45);
    doc.text(metadata.watermark, 0, 0, { align: 'center' });
    doc.restoreGraphicsState();

    // Adicionar metadata no rodapé
    doc.setGState(doc.GState({ opacity: 1 }));
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text(
      `${metadata.userName || metadata.user} - ${new Date(metadata.timestamp).toLocaleString('pt-BR')}`,
      pageWidth - 20,
      pageHeight - 10,
      { align: 'right' }
    );
  }

  // Adicionar metadata ao documento
  doc.setProperties({
    title: `${doc.getProperties().title || 'Relatório'} - ${metadata.watermark}`,
    author: metadata.userName || metadata.user,
    creator: 'Sistema Quadro de Lotação',
    subject: 'Relatório Confidencial',
    keywords: 'confidencial, uso interno',
  });
}

/**
 * Gera metadata de watermark
 */
export function generateWatermarkMetadata(userId: string, userName?: string): WatermarkMetadata {
  return {
    user: userId,
    userName,
    timestamp: new Date().toISOString(),
    watermark: 'Confidencial - Uso Interno',
  };
}

