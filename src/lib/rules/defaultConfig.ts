import { AppRulesConfig } from '@/types/rules';

export const DEFAULT_RULES_CONFIG: AppRulesConfig = {
  version: 1,
  updated_at: new Date().toISOString(),

  size_range_us: {
    junior_keywords: ['junior', 'enfant', 'baby', 'bebe', 'bébé', 'kid', 'kids', 'enfants'],
    female_keywords: ['femme', 'female', 'woman', 'women'],
    male_keywords: ['homme', 'male', 'man', 'men'],
    mixed_keywords: ['mixte', 'mixed', 'unisex', 'unisexe'],
  },

  size_range: {
    shoe_keywords: [
      'chaussure', 'chaussures', 'basket', 'baskets', 'sneaker', 'sneakers',
      'boots', 'bottes', 'botte', 'sandale', 'sandales', 'mule', 'mules',
      'sabot', 'sabots', 'tennis', 'riding_boots', 'riding boots',
      'mocassin', 'mocassins', 'escarpin', 'escarpins', 'ballerine', 'ballerines',
    ],
    sleeping_bag_keywords: ['sac de couchage', 'sleeping bag'],
    sleeping_bag_allowed_sizes: ['Regular', 'Short', 'Long', 'Large', 'Extra Large'],
    letter_size_map: {
      XXS: '2XS',
      XXXS: '3XS',
      XXL: '2XL',
      XXXL: '3XL',
      XXXXL: '4XL',
      XXXXXL: '5XL',
      '2XXL': '3XL',
    },
    female_keywords: ['femme', 'female', 'woman', 'women'],
    male_keywords: ['homme', 'male', 'man', 'men'],
    mixed_keywords: ['mixte', 'mixed', 'unisex', 'unisexe'],
    baby_keywords: ['baby', 'bébé', 'bebe', 'nourrisson'],
    junior_keywords: ['junior', 'enfant', 'kid', 'kids', 'enfants'],
    shoe_bounds: {
      male: {
        baby:   { min: 17, max: 27 },
        junior: { min: 27, max: 38.67 },
        adult:  { min: 39, max: null },
      },
      female: {
        baby:   { min: 17, max: 27 },
        junior: { min: 27, max: 34.67 },
        adult:  { min: 35, max: null },
      },
      mixed: {
        baby:   { min: 17, max: 27 },
        junior: { min: 27, max: 34.67 },
        adult:  { min: 35, max: null },
      },
    },
  },
};

export const RULES_CONFIG_STORAGE_KEY = 'fast_cleaner_rules_config';
