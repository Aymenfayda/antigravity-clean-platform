import { RawRow, SizeRangeUsResult, SizeCategory, CleanStatus } from '@/types';
import { SizeRangeUsRuleConfig } from '@/types/rules';
import { DEFAULT_RULES_CONFIG } from '@/lib/rules/defaultConfig';

// ─── Extraction ───────────────────────────────────────────────

export function extractSizeRangeUs(message: string): string {
  if (!message) return '';
  const match = message.match(/[Aa]dded\s+['"]?(.+?)['"]?\s+to\s+size_range_us/i);
  if (match) return match[1].trim();
  const fallback = message.match(/[Aa]dded\s+(.+?)\s+to\s/i);
  if (fallback) return fallback[1].trim();
  return message.trim();
}

// ─── Category detection ───────────────────────────────────────

export function detectCategoryFromSubName(
  subName: string,
  cfg: SizeRangeUsRuleConfig = DEFAULT_RULES_CONFIG.size_range_us
): SizeCategory {
  if (!subName) return 'unknown';
  const lower = subName.toLowerCase();
  if (cfg.junior_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'junior';
  if (cfg.female_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'female';
  if (cfg.mixed_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'mixed';
  if (cfg.male_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'male';
  return 'unknown';
}

// ─── Normalisation ────────────────────────────────────────────

export function normalizeRaw(value: string): string {
  return value
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ─── Auto-clean per category ──────────────────────────────────

interface CleanAttempt {
  cleaned: string;
  rules_applied: string[];
  valid: boolean;
  reason: string;
}

function fixDecimalComma(value: string): { result: string; applied: boolean } {
  const fixed = value.replace(/(\d),(\d)/g, '$1.$2');
  return { result: fixed, applied: fixed !== value };
}

function cleanMale(value: string): CleanAttempt {
  const rules: string[] = [];
  let v = value;
  const { result, applied } = fixDecimalComma(v);
  if (applied) { v = result; rules.push('comma_to_dot'); }
  const withoutSuffix = v.replace(/\s*[WKMCwkmc]\s*/g, '').trim();
  if (withoutSuffix !== v) { v = withoutSuffix; rules.push('remove_unexpected_suffix'); }
  if (/^[\d./\s]+$/.test(v)) {
    return { cleaned: v.trim(), rules_applied: rules, valid: true, reason: '' };
  }
  return { cleaned: value, rules_applied: [], valid: false, reason: `Format invalide pour homme — attendu : 7 ou 10.5, reçu : "${value}"` };
}

function cleanFemale(value: string): CleanAttempt {
  const rules: string[] = [];
  let v = value;
  const { result, applied } = fixDecimalComma(v);
  if (applied) { v = result; rules.push('comma_to_dot'); }
  const wFirst = v.match(/^W\s+([\d./\s]+)$/i);
  if (wFirst) { v = `${wFirst[1].trim()} W`; rules.push('w_moved_to_end'); }
  const before = v;
  v = v.replace(/([\d./]+)\s*W\b/gi, '$1 W');
  if (v !== before && !rules.includes('w_moved_to_end')) rules.push('add_space_before_W');
  const beforeSlash = v;
  v = v.replace(/\s*\/\s*/g, '/');
  if (v !== beforeSlash) rules.push('normalize_slash_spacing');
  v = v.trim();
  if (/^[\d./]+\s+W$/.test(v)) {
    return { cleaned: v, rules_applied: rules, valid: true, reason: '' };
  }
  return { cleaned: v, rules_applied: rules, valid: false, reason: `Format invalide pour femme — attendu : 13 W ou 15/15.5 W, reçu : "${value}"` };
}

function cleanMixed(value: string): CleanAttempt {
  const rules: string[] = [];
  let v = value;
  const { result, applied } = fixDecimalComma(v);
  if (applied) { v = result; rules.push('comma_to_dot'); }
  const mixedMatch = v.match(/([\d.]+)\s*M\s*\/\s*([\d.]+)\s*W/i);
  if (mixedMatch) {
    const cleaned = `${mixedMatch[1]} M / ${mixedMatch[2]} W`;
    if (cleaned !== v) rules.push('normalize_mixed_format');
    return { cleaned, rules_applied: rules, valid: true, reason: '' };
  }
  return { cleaned: v, rules_applied: rules, valid: false, reason: `Format invalide pour mixte — attendu : 8 M / 7 W, reçu : "${value}"` };
}

function cleanJunior(value: string): CleanAttempt {
  const rules: string[] = [];
  let v = value;
  const { result, applied } = fixDecimalComma(v);
  if (applied) { v = result; rules.push('comma_to_dot'); }
  if (/\bC\b/i.test(v)) {
    return { cleaned: value, rules_applied: [], valid: false, reason: `C interdit pour junior — utiliser uniquement K. Reçu : "${value}"` };
  }
  const before = v;
  v = v.replace(/([\d./]+)\s*K\b/gi, '$1 K');
  if (v !== before) rules.push('add_space_before_K');
  v = v.trim();
  if (/^[\d.]+\s+K$/.test(v)) {
    return { cleaned: v, rules_applied: rules, valid: true, reason: '' };
  }
  return { cleaned: v, rules_applied: rules, valid: false, reason: `Format invalide pour junior — attendu : 6 K, reçu : "${value}"` };
}

// ─── Main cleaner ─────────────────────────────────────────────

export function cleanSizeRangeUsRow(
  row: RawRow,
  rowIndex: number,
  cfg: SizeRangeUsRuleConfig = DEFAULT_RULES_CONFIG.size_range_us
): SizeRangeUsResult {
  const raw_message = row.message ?? '';
  const sub_name = row.sub_name ?? '';

  const extractedRaw = extractSizeRangeUs(raw_message);
  const original_value = extractedRaw;
  const normalized = normalizeRaw(extractedRaw);
  const detected_category = detectCategoryFromSubName(sub_name, cfg);

  if (!normalized) {
    return { row_index: rowIndex, original_value, cleaned_value: '', extracted_size: '', detected_category, status: 'invalid', reason: 'Valeur vide ou non extractible depuis message', corrected_by_rule: '', row };
  }

  if (detected_category === 'unknown') {
    return { row_index: rowIndex, original_value, cleaned_value: normalized, extracted_size: normalized, detected_category, status: 'invalid', reason: `Catégorie non détectée depuis sub_name : "${sub_name}"`, corrected_by_rule: '', row };
  }

  let attempt: CleanAttempt;
  switch (detected_category) {
    case 'male':   attempt = cleanMale(normalized); break;
    case 'female': attempt = cleanFemale(normalized); break;
    case 'mixed':  attempt = cleanMixed(normalized); break;
    case 'junior': attempt = cleanJunior(normalized); break;
    default:       attempt = { cleaned: normalized, rules_applied: [], valid: false, reason: 'Catégorie inconnue' };
  }

  let status: CleanStatus;
  if (!attempt.valid) status = 'invalid';
  else if (attempt.rules_applied.length > 0 || attempt.cleaned !== original_value) status = 'corrected';
  else status = 'valid';

  return {
    row_index: rowIndex,
    original_value,
    cleaned_value: attempt.cleaned,
    extracted_size: normalized,
    detected_category,
    status,
    reason: attempt.valid ? (status === 'corrected' ? 'Valeur corrigée automatiquement' : 'Valeur valide') : attempt.reason,
    corrected_by_rule: attempt.rules_applied.join(', '),
    row,
  };
}

export function cleanSizeRangeUs(
  rows: RawRow[],
  cfg: SizeRangeUsRuleConfig = DEFAULT_RULES_CONFIG.size_range_us
): SizeRangeUsResult[] {
  return rows.map((row, idx) => cleanSizeRangeUsRow(row, idx, cfg));
}
