import { RawRow, SizeRangeResult, SizeRangeError, CleanStatus } from '@/types';
import { SizeRangeRuleConfig } from '@/types/rules';
import { DEFAULT_RULES_CONFIG } from '@/lib/rules/defaultConfig';

// ─── Extraction ───────────────────────────────────────────────

export function extractSizeRange(message: string): string {
  if (!message) return '';
  const withQuotes = message.match(/[Aa]dded\s+['"](.+?)['"]\s+to/i);
  if (withQuotes) return withQuotes[1].trim();
  const noQuotes = message.match(/[Aa]dded\s+(.+?)\s+to\s/i);
  if (noQuotes) return noQuotes[1].trim();
  return message.trim();
}

// ─── Shoe size helpers ────────────────────────────────────────

function isShoeProduct(subName: string, cfg: SizeRangeRuleConfig): boolean {
  const lower = subName.toLowerCase();
  return cfg.shoe_keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

type ShoeGender = 'male' | 'female' | 'mixed' | 'unknown';
type ShoeSegment = 'baby' | 'junior' | 'adult';

function detectShoeGender(subName: string, cfg: SizeRangeRuleConfig): ShoeGender {
  const lower = subName.toLowerCase();
  // Check baby/junior first — they might also match male/female but segment takes priority for gender fallback
  if (cfg.female_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'female';
  if (cfg.mixed_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'mixed';
  if (cfg.male_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'male';
  if (cfg.baby_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'male'; // default baby
  if (cfg.junior_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'male'; // default junior
  return 'unknown';
}

function detectShoeSegment(subName: string, cfg: SizeRangeRuleConfig): ShoeSegment {
  const lower = subName.toLowerCase();
  if (cfg.baby_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'baby';
  if (cfg.junior_keywords.some((kw) => lower.includes(kw.toLowerCase()))) return 'junior';
  return 'adult';
}

function parseShoeSizeNumeric(size: string): number | null {
  const fractionMatch = size.match(/^([\d.]+)\s+(\d+)\/(\d+)$/);
  if (fractionMatch) {
    return parseFloat(fractionMatch[1]) + parseInt(fractionMatch[2]) / parseInt(fractionMatch[3]);
  }
  const num = parseFloat(size.replace(',', '.'));
  return isNaN(num) ? null : num;
}

function validateShoeSize(value: string, subName: string, cfg: SizeRangeRuleConfig): SizeRangeError | null {
  if (!isShoeProduct(subName, cfg)) return null;
  const gender = detectShoeGender(subName, cfg);
  const segment = detectShoeSegment(subName, cfg);
  if (gender === 'unknown') return null;

  const genderBounds = cfg.shoe_bounds[gender];
  const bounds = genderBounds[segment];
  const numeric = parseShoeSizeNumeric(value);
  if (numeric === null) return null;

  const maxLabel = bounds.max !== null ? String(bounds.max) : '∞';
  if (numeric < bounds.min || (bounds.max !== null && numeric > bounds.max)) {
    return {
      rule_id: 'SHOE_SIZE_OUT_OF_RANGE',
      rule_name: 'Pointure hors plage',
      message: `Pointure ${value} hors plage pour ${gender} ${segment} (attendu: ${bounds.min}–${maxLabel})`,
    };
  }
  return null;
}

// ─── Sleeping bag ─────────────────────────────────────────────

function isSleepingBag(row: RawRow, cfg: SizeRangeRuleConfig): boolean {
  const fields = [row.family, row.family_name, row.sub_family, row.sub_family_name, row.category_name];
  return fields.some((f) =>
    f && cfg.sleeping_bag_keywords.some((kw) => f.toLowerCase().includes(kw.toLowerCase()))
  );
}

function normalizeSleepingBagSize(value: string, cfg: SizeRangeRuleConfig): string {
  const lower = value.toLowerCase().trim();
  for (const allowed of cfg.sleeping_bag_allowed_sizes) {
    if (lower === allowed.toLowerCase()) return allowed;
  }
  return value;
}

// ─── Rules ────────────────────────────────────────────────────

function fixLetterSizes(value: string, cfg: SizeRangeRuleConfig): { result: string; applied: boolean; note: string } {
  let result = value;
  let applied = false;
  const corrections: string[] = [];
  for (const [bad, good] of Object.entries(cfg.letter_size_map)) {
    const regex = new RegExp(`\\b${bad}\\b`, 'g');
    if (regex.test(result)) {
      result = result.replace(new RegExp(`\\b${bad}\\b`, 'g'), good);
      corrections.push(`${bad} → ${good}`);
      applied = true;
    }
  }
  return { result, applied, note: corrections.join(', ') };
}

function fixDimensions(value: string): { result: string; applied: boolean } {
  const result = value.replace(/(\d+)\s+[xX]\s+(\d+)/g, '$1x$2');
  return { result, applied: result !== value };
}

function fixAges(value: string): { result: string; applied: boolean } {
  const result = value.replace(/(\d+)\s*ans?\b/gi, (_, num) => {
    const n = parseInt(num);
    return `${n} ${n > 1 ? 'ans' : 'an'}`;
  });
  return { result, applied: result !== value };
}

function fixSpeeds(value: string): { result: string; applied: boolean } {
  const result = value.replace(/(\d+)\s*vitesses?\b/gi, '$1 vitesses');
  return { result, applied: result !== value };
}

function fixInches(value: string): { result: string; applied: boolean } {
  const result = value.replace(/(\d+(?:[.,]\d+)?)\s*pouces?\b/gi, '$1"');
  return { result, applied: result !== value };
}

function fixRangeSeparator(value: string): { result: string; applied: boolean } {
  const result = value.replace(/\b([A-Z0-9]+(?:\.[0-9]+)?)\s*-\s*([A-Z0-9]+(?:\.[0-9]+)?)\b/g, '$1/$2');
  return { result, applied: result !== value };
}

// ─── Main cleaner ─────────────────────────────────────────────

export function cleanSizeRangeRow(
  row: RawRow,
  rowIndex: number,
  cfg: SizeRangeRuleConfig = DEFAULT_RULES_CONFIG.size_range
): SizeRangeResult {
  const raw_message = row.message ?? '';
  const sub_name = row.sub_name ?? '';

  const original_value = extractSizeRange(raw_message);
  const errors: SizeRangeError[] = [];
  const correction_notes: string[] = [];
  let value = original_value;

  if (!value) {
    return { row_index: rowIndex, original_value, cleaned_value: '', status: 'invalid', errors: [{ rule_id: 'EMPTY_VALUE', rule_name: 'Valeur vide', message: 'Aucune valeur extractible depuis message' }], correction_notes: [], row };
  }

  // Sleeping bag check first
  if (isSleepingBag(row, cfg)) {
    const normalized = normalizeSleepingBagSize(value, cfg);
    if (!cfg.sleeping_bag_allowed_sizes.includes(normalized)) {
      errors.push({ rule_id: 'SLEEPING_BAG_INVALID', rule_name: 'Taille sac de couchage invalide', message: `Taille "${value}" invalide. Valeurs autorisées : ${cfg.sleeping_bag_allowed_sizes.join(', ')}` });
    } else {
      if (normalized !== value) correction_notes.push(`Normalisation casse : "${value}" → "${normalized}"`);
      value = normalized;
    }
    const status: CleanStatus = errors.length > 0 ? 'invalid' : (value !== original_value ? 'corrected' : 'valid');
    return { row_index: rowIndex, original_value, cleaned_value: value, status, errors, correction_notes, row };
  }

  // Rule 1: Dimensions
  const dim = fixDimensions(value);
  if (dim.applied) { value = dim.result; correction_notes.push('Dimensions : espaces autour de x supprimés'); }

  // Rule 2: Letter sizes
  const letters = fixLetterSizes(value, cfg);
  if (letters.applied) { value = letters.result; correction_notes.push(`Taille lettre : ${letters.note}`); }

  // Rule 3: Ages
  const ages = fixAges(value);
  if (ages.applied) { value = ages.result; correction_notes.push('Âge : espace ajouté'); }

  // Rule 4: Speeds
  const speeds = fixSpeeds(value);
  if (speeds.applied) { value = speeds.result; correction_notes.push('Vitesses : espace ajouté'); }

  // Rule 5: Inches
  const inches = fixInches(value);
  if (inches.applied) { value = inches.result; correction_notes.push('Pouces : "pouces" remplacé par "'); }

  // Rule 6: Range separator
  const sep = fixRangeSeparator(value);
  if (sep.applied) { value = sep.result; correction_notes.push('Séparateur : "-" remplacé par "/"'); }

  // Rule 7: Shoe size validation
  const shoeError = validateShoeSize(value, sub_name, cfg);
  if (shoeError) errors.push(shoeError);

  const status: CleanStatus = errors.length > 0 ? 'invalid' : correction_notes.length > 0 ? 'corrected' : 'valid';
  return { row_index: rowIndex, original_value, cleaned_value: value, status, errors, correction_notes, row };
}

export function cleanSizeRange(
  rows: RawRow[],
  cfg: SizeRangeRuleConfig = DEFAULT_RULES_CONFIG.size_range
): SizeRangeResult[] {
  return rows.map((row, idx) => cleanSizeRangeRow(row, idx, cfg));
}
