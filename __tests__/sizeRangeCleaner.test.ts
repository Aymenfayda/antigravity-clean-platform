import {
  extractSizeRange,
  cleanSizeRangeRow,
} from '../src/lib/cleaners/sizeRangeCleaner';
import { RawRow } from '../src/types';

// ─── extractSizeRange ─────────────────────────────────────────
describe('extractSizeRange', () => {
  it('extracts with single quotes', () => {
    expect(extractSizeRange("Added 'XXL' to size_range")).toBe('XXL');
  });

  it('extracts with double quotes', () => {
    expect(extractSizeRange('Added "S-M" to size_range')).toBe('S-M');
  });

  it('extracts without quotes', () => {
    expect(extractSizeRange('Added 38 to size_range')).toBe('38');
  });

  it('returns empty for empty string', () => {
    expect(extractSizeRange('')).toBe('');
  });
});

// ─── Helpers ──────────────────────────────────────────────────
const makeRow = (message: string, sub_name = '', extra: Partial<RawRow> = {}): RawRow => ({
  message,
  sub_name,
  ...extra,
});

// ─── Dimensions ───────────────────────────────────────────────
describe('cleanSizeRangeRow — dimensions', () => {
  it('corrects "15 x 20 cm" to "15x20 cm"', () => {
    const result = cleanSizeRangeRow(makeRow("Added '15 x 20 cm' to size_range"), 0);
    expect(result.cleaned_value).toBe('15x20 cm');
    expect(result.status).toBe('corrected');
  });

  it('leaves valid dimension untouched', () => {
    const result = cleanSizeRangeRow(makeRow("Added '15x20 cm' to size_range"), 0);
    expect(result.cleaned_value).toBe('15x20 cm');
    expect(result.status).toBe('valid');
  });
});

// ─── Letter sizes ─────────────────────────────────────────────
describe('cleanSizeRangeRow — letter sizes', () => {
  it('corrects XXL to 2XL', () => {
    const result = cleanSizeRangeRow(makeRow("Added 'XXL' to size_range"), 0);
    expect(result.cleaned_value).toBe('2XL');
    expect(result.status).toBe('corrected');
  });

  it('corrects XXXL to 3XL', () => {
    const result = cleanSizeRangeRow(makeRow("Added 'XXXL' to size_range"), 0);
    expect(result.cleaned_value).toBe('3XL');
  });

  it('corrects XXXXL to 4XL', () => {
    const result = cleanSizeRangeRow(makeRow("Added 'XXXXL' to size_range"), 0);
    expect(result.cleaned_value).toBe('4XL');
  });

  it('corrects XXXXXL to 5XL', () => {
    const result = cleanSizeRangeRow(makeRow("Added 'XXXXXL' to size_range"), 0);
    expect(result.cleaned_value).toBe('5XL');
  });

  it('corrects XXS to 2XS', () => {
    const result = cleanSizeRangeRow(makeRow("Added 'XXS' to size_range"), 0);
    expect(result.cleaned_value).toBe('2XS');
  });

  it('leaves XL unchanged', () => {
    const result = cleanSizeRangeRow(makeRow("Added 'XL' to size_range"), 0);
    expect(result.cleaned_value).toBe('XL');
    expect(result.status).toBe('valid');
  });
});

// ─── Ages ─────────────────────────────────────────────────────
describe('cleanSizeRangeRow — ages', () => {
  it('corrects "2ans" to "2 ans"', () => {
    const result = cleanSizeRangeRow(makeRow("Added '2ans' to size_range"), 0);
    expect(result.cleaned_value).toBe('2 ans');
    expect(result.status).toBe('corrected');
  });

  it('corrects "1an" to "1 an"', () => {
    const result = cleanSizeRangeRow(makeRow("Added '1an' to size_range"), 0);
    expect(result.cleaned_value).toBe('1 an');
  });

  it('leaves "3 ans" unchanged', () => {
    const result = cleanSizeRangeRow(makeRow("Added '3 ans' to size_range"), 0);
    expect(result.cleaned_value).toBe('3 ans');
    expect(result.status).toBe('valid');
  });
});

// ─── Speeds ───────────────────────────────────────────────────
describe('cleanSizeRangeRow — speeds', () => {
  it('corrects "12vitesses" to "12 vitesses"', () => {
    const result = cleanSizeRangeRow(makeRow("Added '12vitesses' to size_range"), 0);
    expect(result.cleaned_value).toBe('12 vitesses');
    expect(result.status).toBe('corrected');
  });

  it('leaves "12 vitesses" unchanged', () => {
    const result = cleanSizeRangeRow(makeRow("Added '12 vitesses' to size_range"), 0);
    expect(result.status).toBe('valid');
  });
});

// ─── Inches ───────────────────────────────────────────────────
describe('cleanSizeRangeRow — inches', () => {
  it('corrects "12 pouces" to \'12"\'', () => {
    const result = cleanSizeRangeRow(makeRow("Added '12 pouces' to size_range"), 0);
    expect(result.cleaned_value).toBe('12"');
    expect(result.status).toBe('corrected');
  });

  it('corrects "29pouces" to \'29"\'', () => {
    const result = cleanSizeRangeRow(makeRow("Added '29pouces' to size_range"), 0);
    expect(result.cleaned_value).toBe('29"');
  });
});

// ─── Range separator ──────────────────────────────────────────
describe('cleanSizeRangeRow — range separator', () => {
  it('corrects "S-M" to "S/M"', () => {
    const result = cleanSizeRangeRow(makeRow("Added 'S-M' to size_range"), 0);
    expect(result.cleaned_value).toBe('S/M');
    expect(result.status).toBe('corrected');
  });

  it('corrects "38-40" to "38/40"', () => {
    const result = cleanSizeRangeRow(makeRow("Added '38-40' to size_range"), 0);
    expect(result.cleaned_value).toBe('38/40');
  });

  it('corrects "2XL-3XL" to "2XL/3XL"', () => {
    const result = cleanSizeRangeRow(makeRow("Added '2XL-3XL' to size_range"), 0);
    expect(result.cleaned_value).toBe('2XL/3XL');
  });

  it('leaves "S/M" unchanged', () => {
    const result = cleanSizeRangeRow(makeRow("Added 'S/M' to size_range"), 0);
    expect(result.status).toBe('valid');
  });
});

// ─── Sleeping bag ─────────────────────────────────────────────
describe('cleanSizeRangeRow — sleeping bag', () => {
  const sleepRow = (msg: string) => makeRow(msg, '', { family_name: 'Sac de couchage' });

  it('accepts Regular', () => {
    const result = cleanSizeRangeRow(sleepRow("Added 'Regular' to size_range"), 0);
    expect(result.status).toBe('valid');
  });

  it('normalizes "regular" to "Regular"', () => {
    const result = cleanSizeRangeRow(sleepRow("Added 'regular' to size_range"), 0);
    expect(result.cleaned_value).toBe('Regular');
    expect(result.status).toBe('corrected');
  });

  it('rejects invalid sleeping bag size', () => {
    const result = cleanSizeRangeRow(sleepRow("Added 'XXL' to size_range"), 0);
    expect(result.status).toBe('invalid');
  });

  it('accepts Extra Large', () => {
    const result = cleanSizeRangeRow(sleepRow("Added 'Extra Large' to size_range"), 0);
    expect(result.status).toBe('valid');
  });
});

// ─── Shoe size validation ─────────────────────────────────────
describe('cleanSizeRangeRow — shoe size', () => {
  it('rejects out-of-range adult male size', () => {
    const result = cleanSizeRangeRow(
      makeRow("Added '25' to size_range", 'chaussures homme adulte'),
      0
    );
    expect(result.status).toBe('invalid');
    expect(result.errors[0].rule_id).toBe('SHOE_SIZE_OUT_OF_RANGE');
  });

  it('accepts valid adult male size', () => {
    const result = cleanSizeRangeRow(
      makeRow("Added '42' to size_range", 'chaussures homme adulte'),
      0
    );
    expect(result.status).toBe('valid');
  });

  it('accepts valid adult female size', () => {
    const result = cleanSizeRangeRow(
      makeRow("Added '38' to size_range", 'sneakers femme adulte'),
      0
    );
    expect(result.status).toBe('valid');
  });
});

// ─── Empty / edge cases ───────────────────────────────────────
describe('cleanSizeRangeRow — edge cases', () => {
  it('returns invalid for empty message', () => {
    const result = cleanSizeRangeRow(makeRow(''), 0);
    expect(result.status).toBe('invalid');
  });
});
