/**
 * Export Utilities for Mabini Tourism Office Dashboard
 * Provides RFC 4180-compliant CSV generation with UTF-8 BOM support for Excel
 * and Spreadsheet Formula Injection (CWE-1236) neutralization.
 */

const FORMULA_TRIGGER_RE = /^[ \t\r]*[=+\-@]|^[\t\r]/;

export type CsvCellValue = string | number | boolean | null | undefined;

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes OWASP-defined
 * spreadsheet formula prefixes (=, +, -, @, tab, CR) on string values
 * by prepending a single quote so Excel treats the cell as plain text.
 */
export function escapeCsvCell(val: CsvCellValue): string {
  if (val === null || val === undefined) return '""';
  let str = String(val);
  if (typeof val === 'string' && FORMULA_TRIGGER_RE.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildCsvContent(headers: string[], rows: CsvCellValue[][]): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const rowLines = rows.map((r) => r.map(escapeCsvCell).join(','));
  return '\uFEFF' + [headerLine, ...rowLines].join('\r\n');
}

export function downloadCsv(filename: string, headers: string[], rows: CsvCellValue[][]): void {
  const csvContent = buildCsvContent(headers, rows);

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatPhp(amount: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 2,
  }).format(amount);
}
