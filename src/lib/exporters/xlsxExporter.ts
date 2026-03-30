import { SizeRangeUsResult, SizeRangeResult, ProcessingStats } from '@/types';
import { format } from 'date-fns';

type XLSXModule = typeof import('xlsx');

async function getXLSX(): Promise<XLSXModule> {
  return await import('xlsx');
}

// ─── size_range_us exports ────────────────────────────────────

export async function exportCleanedFileUs(
  results: SizeRangeUsResult[],
  processedAt: string
): Promise<Buffer> {
  const XLSX = await getXLSX();

  const rows = results.map((r) => ({
    ...r.row,
    original_value: r.original_value,
    extracted_size: r.extracted_size,
    cleaned_value: r.cleaned_value,
    detected_category: r.detected_category,
    status: r.status,
    reason: r.reason,
    corrected_by_rule: r.corrected_by_rule,
    processed_at: processedAt,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Cleaned');
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}

export async function exportErrorReportUs(results: SizeRangeUsResult[]): Promise<Buffer> {
  const XLSX = await getXLSX();

  const errorRows = results
    .filter((r) => r.status === 'invalid' || r.status === 'corrected')
    .map((r) => ({
      sub_id: r.row.sub_id ?? '',
      attribute_code: r.row.attribute_code ?? '',
      sub_name: r.row.sub_name ?? '',
      message: r.row.message ?? '',
      username: r.row.username ?? '',
      created_at: r.row.created_at ?? '',
      original_value: r.original_value,
      extracted_size: r.extracted_size,
      cleaned_value: r.cleaned_value,
      detected_category: r.detected_category,
      status: r.status,
      reason: r.reason,
      corrected_by_rule: r.corrected_by_rule,
    }));

  const ws = XLSX.utils.json_to_sheet(errorRows.length ? errorRows : [{ info: 'Aucune anomalie détectée' }]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Rapport erreurs');
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}

// ─── size_range exports ───────────────────────────────────────

export async function exportCleanedFileRange(
  results: SizeRangeResult[],
  processedAt: string
): Promise<Buffer> {
  const XLSX = await getXLSX();

  const rows = results.map((r) => ({
    ...r.row,
    original_value: r.original_value,
    cleaned_value: r.cleaned_value,
    status: r.status,
    errors: r.errors.map((e) => e.message).join(' | '),
    correction_notes: r.correction_notes.join(' | '),
    processed_at: processedAt,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Cleaned');
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}

export async function exportErrorReportRange(results: SizeRangeResult[]): Promise<Buffer> {
  const XLSX = await getXLSX();

  const errorRows = results
    .filter((r) => r.status === 'invalid' || r.status === 'corrected')
    .flatMap((r) => {
      if (r.errors.length === 0) {
        // corrected only
        return [{
          sub_id: r.row.sub_id ?? '',
          attribute_code: r.row.attribute_code ?? '',
          sub_name: r.row.sub_name ?? '',
          message: r.row.message ?? '',
          username: r.row.username ?? '',
          created_at: r.row.created_at ?? '',
          original_value: r.original_value,
          cleaned_value: r.cleaned_value,
          status: r.status,
          rule_id: '',
          rule_name: 'Auto-correction',
          error_message: r.correction_notes.join(' | '),
        }];
      }
      return r.errors.map((e) => ({
        sub_id: r.row.sub_id ?? '',
        attribute_code: r.row.attribute_code ?? '',
        sub_name: r.row.sub_name ?? '',
        message: r.row.message ?? '',
        username: r.row.username ?? '',
        created_at: r.row.created_at ?? '',
        original_value: r.original_value,
        cleaned_value: r.cleaned_value,
        status: r.status,
        rule_id: e.rule_id,
        rule_name: e.rule_name,
        error_message: e.message,
      }));
    });

  const ws = XLSX.utils.json_to_sheet(errorRows.length ? errorRows : [{ info: 'Aucune anomalie détectée' }]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Rapport erreurs');
  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}

// ─── Generic stats-to-sheet ───────────────────────────────────

export function buildStatsSheet(stats: ProcessingStats) {
  return [
    { Métrique: 'Total lignes', Valeur: stats.total },
    { Métrique: 'Lignes valides', Valeur: stats.valid },
    { Métrique: 'Lignes corrigées', Valeur: stats.corrected },
    { Métrique: 'Lignes invalides', Valeur: stats.invalid },
  ];
}

export function generateFileName(prefix: string, ext = 'xlsx'): string {
  const now = format(new Date(), 'yyyyMMdd_HHmmss');
  return `${prefix}_${now}.${ext}`;
}
