import { RawRow } from '@/types';

/**
 * Parses a File object (CSV or XLSX) and returns an array of raw rows.
 * This runs in the API route (Node.js environment).
 */

const EXPECTED_COLUMNS = [
  'message',
  'sub_name',
  'attribute_code',
  'family',
  'family_name',
  'sub_family',
  'sub_family_name',
  'category',
  'category_name',
  'username',
  'created_at',
  'sub_id',
];

export interface ParseResult {
  rows: RawRow[];
  missing_columns: string[];
  total_columns: string[];
}

export async function parseFile(buffer: Buffer, fileName: string): Promise<ParseResult> {
  const ext = fileName.split('.').pop()?.toLowerCase();

  let rows: RawRow[] = [];

  if (ext === 'csv') {
    rows = parseCSV(buffer.toString('utf-8'));
  } else if (ext === 'xlsx' || ext === 'xls') {
    rows = await parseXLSX(buffer);
  } else {
    throw new Error(`Format non supporté : ${ext}. Utilisez CSV ou XLSX.`);
  }

  if (rows.length === 0) {
    return { rows: [], missing_columns: EXPECTED_COLUMNS, total_columns: [] };
  }

  const total_columns = Object.keys(rows[0]);
  const missing_columns = EXPECTED_COLUMNS.filter(
    (col) => !total_columns.map((c) => c.toLowerCase().trim()).includes(col.toLowerCase())
  );

  return { rows, missing_columns, total_columns };
}

function parseCSV(content: string): RawRow[] {
  // Normalize line endings
  const normalized = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n').filter((l) => l.trim() !== '');

  if (lines.length < 2) return [];

  const headers = splitCSVLine(lines[0]).map((h) => h.trim().replace(/^"|"$/g, ''));

  const rows: RawRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = splitCSVLine(lines[i]);
    const row: RawRow = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx]?.trim().replace(/^"|"$/g, '') ?? '';
    });
    rows.push(row);
  }
  return rows;
}

function splitCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

async function parseXLSX(buffer: Buffer): Promise<RawRow[]> {
  // Dynamic import to avoid SSR issues
  const XLSX = await import('xlsx');
  const workbook = XLSX.read(buffer, { type: 'buffer', codepage: 65001 });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json<RawRow>(sheet, {
    defval: '',
    raw: false,
  });
  return data;
}
