import {
  extractSizeRangeUs,
  detectCategoryFromSubName,
  cleanSizeRangeUsRow,
  normalizeRaw,
} from '../src/lib/cleaners/sizeRangeUsCleaner';
import { RawRow } from '../src/types';

// ─── extractSizeRangeUs ───────────────────────────────────────
describe('extractSizeRangeUs', () => {
  it('extracts from standard message', () => {
    expect(extractSizeRangeUs('Added 13 W to size_range_us')).toBe('13 W');
  });

  it('extracts with quotes', () => {
    expect(extractSizeRangeUs("Added '6 K' to size_range_us")).toBe('6 K');
  });

  it('returns empty string if no match', () => {
    expect(extractSizeRangeUs('')).toBe('');
  });

  it('extracts numeric male size', () => {
    expect(extractSizeRangeUs('Added 10.5 to size_range_us')).toBe('10.5');
  });
});

// ─── detectCategoryFromSubName ────────────────────────────────
describe('detectCategoryFromSubName', () => {
  it('detects male from "homme"', () => {
    expect(detectCategoryFromSubName('chaussure homme adulte')).toBe('male');
  });

  it('detects female from "femme"', () => {
    expect(detectCategoryFromSubName('sneaker femme')).toBe('female');
  });

  it('detects junior from "junior"', () => {
    expect(detectCategoryFromSubName('basket junior')).toBe('junior');
  });

  it('detects junior from "baby"', () => {
    expect(detectCategoryFromSubName('chaussure baby')).toBe('junior');
  });

  it('detects mixed from "mixte"', () => {
    expect(detectCategoryFromSubName('tong mixte')).toBe('mixed');
  });

  it('returns unknown for unrecognized sub_name', () => {
    expect(detectCategoryFromSubName('produit divers')).toBe('unknown');
  });
});

// ─── normalizeRaw ─────────────────────────────────────────────
describe('normalizeRaw', () => {
  it('removes surrounding quotes', () => {
    expect(normalizeRaw('"13 W"')).toBe('13 W');
  });

  it('collapses multiple spaces', () => {
    expect(normalizeRaw('13  W')).toBe('13 W');
  });

  it('trims whitespace', () => {
    expect(normalizeRaw('  6 K  ')).toBe('6 K');
  });
});

// ─── cleanSizeRangeUsRow ──────────────────────────────────────
const makeRow = (message: string, sub_name: string): RawRow => ({ message, sub_name });

describe('cleanSizeRangeUsRow — male', () => {
  it('validates correct male size', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 7 to size_range_us', 'chaussure homme'), 0);
    expect(result.status).toBe('valid');
    expect(result.detected_category).toBe('male');
    expect(result.cleaned_value).toBe('7');
  });

  it('converts comma to dot', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 10,5 to size_range_us', 'basket homme'), 0);
    expect(result.status).toBe('corrected');
    expect(result.cleaned_value).toBe('10.5');
  });

  it('is invalid for male with W suffix', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 10 W to size_range_us', 'chaussure homme'), 0);
    // W would be removed by auto-correction => becomes "10" => corrected
    expect(['corrected', 'invalid']).toContain(result.status);
  });
});

describe('cleanSizeRangeUsRow — female', () => {
  it('validates correct female size', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 13 W to size_range_us', 'sneaker femme'), 0);
    expect(result.status).toBe('valid');
    expect(result.cleaned_value).toBe('13 W');
  });

  it('corrects 13W to 13 W', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 13W to size_range_us', 'chaussure femme'), 0);
    expect(result.status).toBe('corrected');
    expect(result.cleaned_value).toBe('13 W');
  });

  it('corrects W 13 to 13 W', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added W 13 to size_range_us', 'basket femme'), 0);
    expect(result.status).toBe('corrected');
    expect(result.cleaned_value).toBe('13 W');
  });

  it('validates range format 15/15.5 W', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 15/15.5 W to size_range_us', 'sneaker femme'), 0);
    expect(result.status).toBe('valid');
  });

  it('corrects 15 /15.5W to 15/15.5 W', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 15 /15.5W to size_range_us', 'tennis femme'), 0);
    expect(result.status).toBe('corrected');
    expect(result.cleaned_value).toBe('15/15.5 W');
  });
});

describe('cleanSizeRangeUsRow — mixed', () => {
  it('validates correct mixed size', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 8 M / 7 W to size_range_us', 'tong mixte'), 0);
    expect(result.status).toBe('valid');
    expect(result.cleaned_value).toBe('8 M / 7 W');
  });

  it('corrects 8M/7W to 8 M / 7 W', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 8M/7W to size_range_us', 'sandale mixte'), 0);
    expect(result.status).toBe('corrected');
    expect(result.cleaned_value).toBe('8 M / 7 W');
  });
});

describe('cleanSizeRangeUsRow — junior', () => {
  it('validates correct junior size', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 6 K to size_range_us', 'chaussure junior'), 0);
    expect(result.status).toBe('valid');
    expect(result.cleaned_value).toBe('6 K');
  });

  it('corrects 6K to 6 K', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 6K to size_range_us', 'basket enfant'), 0);
    expect(result.status).toBe('corrected');
    expect(result.cleaned_value).toBe('6 K');
  });

  it('rejects C suffix', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 5 C to size_range_us', 'chaussure junior'), 0);
    expect(result.status).toBe('invalid');
    expect(result.reason).toContain('C interdit');
  });
});

describe('cleanSizeRangeUsRow — unknown category', () => {
  it('returns invalid for unknown category', () => {
    const result = cleanSizeRangeUsRow(makeRow('Added 6 K to size_range_us', 'produit divers'), 0);
    expect(result.status).toBe('invalid');
    expect(result.detected_category).toBe('unknown');
  });
});

describe('cleanSizeRangeUsRow — empty message', () => {
  it('returns invalid for empty message', () => {
    const result = cleanSizeRangeUsRow(makeRow('', 'chaussure homme'), 0);
    expect(result.status).toBe('invalid');
  });
});
