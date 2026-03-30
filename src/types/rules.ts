// ============================================================
// RULE CONFIGURATION TYPES
// All parameters configurable through the Admin UI
// ============================================================

export interface ShoeBounds {
  min: number;
  max: number | null; // null = no upper bound
}

export interface ShoeSegmentBounds {
  baby: ShoeBounds;
  junior: ShoeBounds;
  adult: ShoeBounds;
}

export interface SizeRangeUsRuleConfig {
  /** Keywords that map sub_name to the "junior" category */
  junior_keywords: string[];
  /** Keywords that map sub_name to the "female" category */
  female_keywords: string[];
  /** Keywords that map sub_name to the "male" category */
  male_keywords: string[];
  /** Keywords that map sub_name to the "mixed" category */
  mixed_keywords: string[];
}

export interface SizeRangeRuleConfig {
  /** Keywords in sub_name that indicate a shoe product */
  shoe_keywords: string[];
  /** Keywords in family/family_name/sub_family that indicate a sleeping bag */
  sleeping_bag_keywords: string[];
  /** Allowed sizes for sleeping bag products */
  sleeping_bag_allowed_sizes: string[];
  /** Letter size corrections: key = bad value, value = corrected value */
  letter_size_map: Record<string, string>;
  /** Shoe size bounds by gender and segment */
  shoe_bounds: {
    male: ShoeSegmentBounds;
    female: ShoeSegmentBounds;
    mixed: ShoeSegmentBounds;
  };
  /** Keywords in sub_name identifying female products (for shoe bounds) */
  female_keywords: string[];
  /** Keywords in sub_name identifying male products (for shoe bounds) */
  male_keywords: string[];
  /** Keywords in sub_name identifying mixed products (for shoe bounds) */
  mixed_keywords: string[];
  /** Keywords in sub_name identifying baby segment */
  baby_keywords: string[];
  /** Keywords in sub_name identifying junior segment */
  junior_keywords: string[];
}

export interface AppRulesConfig {
  size_range_us: SizeRangeUsRuleConfig;
  size_range: SizeRangeRuleConfig;
  /** Auto-incremented version for change tracking */
  version: number;
  updated_at: string;
}
