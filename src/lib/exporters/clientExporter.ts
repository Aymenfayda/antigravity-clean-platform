/**
 * Client-side XLSX export using the browser's xlsx library.
 * Used to re-download results from session history without re-processing.
 */

import { SizeRangeUsResult, SizeRangeResult, SessionEntry } from '@/types';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatTs(isoStr: string) {
  return isoStr.replace(/[:.]/g, '-').slice(0, 19);
}

async function getXLSX() {
  return await import('xlsx');
}

export async function reDownloadCleaned(entry: SessionEntry) {
  const XLSX = await getXLSX();

  let rows: object[] = [];

  if (entry.clean_type === 'size_range_us' && entry.results_us) {
    rows = entry.results_us.map((r: SizeRangeUsResult) => ({
      ...r.row,
      original_value: r.original_value,
      extracted_size: r.extracted_size,
      cleaned_value: r.cleaned_value,
      detected_category: r.detected_category,
      status: r.status,
      reason: r.reason,
      corrected_by_rule: r.corrected_by_rule,
      processed_at: entry.processed_at,
    }));
  } else if (entry.clean_type === 'size_range' && entry.results_range) {
    rows = entry.results_range.map((r: SizeRangeResult) => ({
      ...r.row,
      original_value: r.original_value,
      cleaned_value: r.cleaned_value,
      status: r.status,
      errors: r.errors.map((e) => e.message).join(' | '),
      correction_notes: r.correction_notes.join(' | '),
      processed_at: entry.processed_at,
    }));
  }

  if (rows.length === 0) return;

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Cleaned');
  const buffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  downloadBlob(blob, `${entry.clean_type}_cleaned_${formatTs(entry.processed_at)}.xlsx`);
}

export async function reDownloadErrors(entry: SessionEntry) {
  const XLSX = await getXLSX();

  let rows: object[] = [];

  if (entry.clean_type === 'size_range_us' && entry.results_us) {
    rows = entry.results_us
      .filter((r: SizeRangeUsResult) => r.status !== 'valid')
      .map((r: SizeRangeUsResult) => ({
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
  } else if (entry.clean_type === 'size_range' && entry.results_range) {
    rows = entry.results_range
      .filter((r: SizeRangeResult) => r.status !== 'valid')
      .flatMap((r: SizeRangeResult) =>
        r.errors.length > 0
          ? r.errors.map((e) => ({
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
            }))
          : [{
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
            }]
      );
  }

  if (rows.length === 0) {
    rows = [{ info: 'Aucune anomalie détectée' }];
  }

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Rapport erreurs');
  const buffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  downloadBlob(blob, `${entry.clean_type}_errors_${formatTs(entry.processed_at)}.xlsx`);
}
