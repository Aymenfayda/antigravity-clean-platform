// ============================================================
// CORE TYPES - Antigravity Clean Platform
// ============================================================

export type CleanStatus = 'valid' | 'corrected' | 'invalid' | 'accepted';
export type CleanType = 'size_range' | 'size_range_us';
export type SizeCategory = 'male' | 'female' | 'mixed' | 'junior' | 'unknown';
export type FilterStatus = 'all' | 'valid' | 'corrected' | 'invalid' | 'accepted';

// ─── Raw Row from uploaded file ───────────────────────────────
export interface RawRow {
  message?: string;
  sub_name?: string;
  attribute_code?: string;
  family?: string;
  family_name?: string;
  sub_family?: string;
  sub_family_name?: string;
  category?: string;
  category_name?: string;
  username?: string;
  created_at?: string;
  sub_id?: string;
  [key: string]: string | undefined;
}

// ─── size_range_us ────────────────────────────────────────────
export interface SizeRangeUsResult {
  row_index: number;
  original_value: string;
  cleaned_value: string;
  extracted_size: string;
  detected_category: SizeCategory;
  status: CleanStatus;
  reason: string;
  corrected_by_rule: string;
  row: RawRow;
}

// ─── size_range ───────────────────────────────────────────────
export interface SizeRangeError {
  rule_id: string;
  rule_name: string;
  message: string;
}

export interface SizeRangeResult {
  row_index: number;
  original_value: string;
  cleaned_value: string;
  status: CleanStatus;
  errors: SizeRangeError[];
  correction_notes: string[];
  row: RawRow;
}

// ─── Stats ────────────────────────────────────────────────────
export interface ProcessingStats {
  total: number;
  valid: number;
  corrected: number;
  invalid: number;
}

// ─── Processing results ───────────────────────────────────────
export interface ProcessingResultUs {
  results: SizeRangeUsResult[];
  stats: ProcessingStats;
  missing_columns: string[];
  processed_at: string;
}

export interface ProcessingResultRange {
  results: SizeRangeResult[];
  stats: ProcessingStats;
  missing_columns: string[];
  processed_at: string;
}

// ─── Session history ──────────────────────────────────────────
export interface SessionEntry {
  id: string;
  file_name: string;
  clean_type: CleanType;
  processed_at: string;
  stats: ProcessingStats;
  results_us?: SizeRangeUsResult[];
  results_range?: SizeRangeResult[];
  missing_columns: string[];
}

// ─── Rule definitions (for UI display) ───────────────────────
export interface RuleDefinition {
  id: string;
  name: string;
  description: string;
  example_before?: string;
  example_after?: string;
  category?: string;
}

// ─── Error count by rule ──────────────────────────────────────
export interface RuleErrorCount {
  rule_id: string;
  rule_name: string;
  count: number;
}

// ─── API response ─────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// ─── Export options ───────────────────────────────────────────
export interface ExportOptions {
  fileName: string;
  sheetName?: string;
}
