import { BookOpen, ChevronRight } from 'lucide-react';
import { RuleDefinition } from '@/types';
import clsx from 'clsx';

const RULES_SIZE_RANGE_US: RuleDefinition[] = [
  {
    id: 'EXTRACT',
    name: 'Extraction depuis message',
    description: 'La valeur est extraite depuis le champ message avec le pattern "Added ... to size_range_us".',
    example_before: 'Added 13 W to size_range_us',
    example_after: '13 W',
    category: 'Extraction',
  },
  {
    id: 'CATEGORY',
    name: 'Détection catégorie',
    description: 'La catégorie est déduite depuis sub_name : junior/enfant/baby → junior, femme → female, homme → male, mixte → mixed.',
    category: 'Détection',
  },
  {
    id: 'COMMA_DOT',
    name: 'Virgule → point',
    description: 'Les séparateurs décimaux par virgule sont convertis en point.',
    example_before: '10,5',
    example_after: '10.5',
    category: 'Normalisation',
  },
  {
    id: 'MALE_FORMAT',
    name: 'Format homme',
    description: 'Nombre seul sans lettre. Pas de W, K, M, C.',
    example_before: '7',
    example_after: '7',
    category: 'Validation',
  },
  {
    id: 'FEMALE_W',
    name: 'Format femme — suffixe W',
    description: 'W obligatoire avec espace avant. W en fin de valeur. Format : 13 W ou 15/15.5 W.',
    example_before: '13W',
    example_after: '13 W',
    category: 'Correction',
  },
  {
    id: 'FEMALE_W_FIRST',
    name: 'W en début — inversion',
    description: 'Si W est en début de valeur, la valeur est inversée automatiquement.',
    example_before: 'W 13',
    example_after: '13 W',
    category: 'Correction',
  },
  {
    id: 'MIXED_FORMAT',
    name: 'Format mixte',
    description: 'Format exact : "<num> M / <num> W". Espaces normalisés automatiquement.',
    example_before: '8M/7W',
    example_after: '8 M / 7 W',
    category: 'Correction',
  },
  {
    id: 'JUNIOR_K',
    name: 'Format junior — suffixe K',
    description: 'K obligatoire avec espace avant. C est interdit.',
    example_before: '6K',
    example_after: '6 K',
    category: 'Correction',
  },
  {
    id: 'JUNIOR_C_FORBIDDEN',
    name: 'C interdit en junior',
    description: 'Le suffixe C est interdit pour les tailles junior. Seul K est accepté.',
    example_before: '5 C',
    example_after: '❌ Invalide',
    category: 'Validation',
  },
];

const RULES_SIZE_RANGE: RuleDefinition[] = [
  {
    id: 'EXTRACT_RANGE',
    name: 'Extraction depuis message',
    description: 'La valeur est extraite depuis le champ message avec le pattern "Added \'...\' to".',
    example_before: "Added 'XXL' to size_range",
    example_after: 'XXL',
    category: 'Extraction',
  },
  {
    id: 'DIMENSIONS',
    name: 'Dimensions — espaces autour de x',
    description: 'Les espaces autour du x dans les dimensions sont supprimés.',
    example_before: '15 x 20 cm',
    example_after: '15x20 cm',
    category: 'Correction',
  },
  {
    id: 'LETTER_SIZES',
    name: 'Tailles lettres — normalisation',
    description: 'XXS, XXL, XXXL… sont convertis en 2XS, 2XL, 3XL…',
    example_before: 'XXL',
    example_after: '2XL',
    category: 'Correction',
  },
  {
    id: 'AGES',
    name: 'Âges — espace obligatoire',
    description: '1an → 1 an, 2ans → 2 ans. Espace entre nombre et unité obligatoire.',
    example_before: '2ans',
    example_after: '2 ans',
    category: 'Correction',
  },
  {
    id: 'SHOE_SIZE',
    name: 'Pointures chaussures',
    description: 'Validation des pointures selon le genre (homme/femme/mixte) et le segment (baby/junior/adult). Les valeurs hors plage sont signalées.',
    category: 'Validation',
  },
  {
    id: 'SPEEDS',
    name: 'Vitesses — espace obligatoire',
    description: '"12vitesses" → "12 vitesses". Espace entre nombre et unité obligatoire.',
    example_before: '12vitesses',
    example_after: '12 vitesses',
    category: 'Correction',
  },
  {
    id: 'INCHES',
    name: 'Pouces — symbole "',
    description: 'Le mot "pouces" est remplacé par le symbole ".',
    example_before: '12 pouces',
    example_after: '12"',
    category: 'Correction',
  },
  {
    id: 'SLEEPING_BAG',
    name: 'Sacs de couchage',
    description: 'Pour les familles Sac de couchage, seuls Regular/Short/Long/Large/Extra Large sont autorisés.',
    example_before: 'regular',
    example_after: 'Regular',
    category: 'Validation',
  },
  {
    id: 'RANGE_SEPARATOR',
    name: 'Séparateur de plage — "/" au lieu de "-"',
    description: 'Le tiret "-" entre deux tailles est remplacé par "/".',
    example_before: 'S-M',
    example_after: 'S/M',
    category: 'Correction',
  },
];

interface RulesPanelProps {
  type: 'size_range' | 'size_range_us';
}

const CATEGORY_COLORS: Record<string, string> = {
  Extraction: 'bg-blue-50 text-blue-700',
  Détection: 'bg-purple-50 text-purple-700',
  Normalisation: 'bg-gray-100 text-gray-600',
  Validation: 'bg-amber-50 text-amber-700',
  Correction: 'bg-green-50 text-green-700',
};

export default function RulesPanel({ type }: RulesPanelProps) {
  const rules = type === 'size_range_us' ? RULES_SIZE_RANGE_US : RULES_SIZE_RANGE;

  const grouped = rules.reduce<Record<string, RuleDefinition[]>>((acc, rule) => {
    const cat = rule.category ?? 'Autre';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(rule);
    return acc;
  }, {});

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-5">
        <BookOpen className="w-4 h-4 text-brand-600" />
        <h3 className="font-semibold text-gray-900 text-sm">Règles appliquées</h3>
        <span className="ml-auto text-xs text-gray-400">{rules.length} règles</span>
      </div>

      <div className="space-y-5">
        {Object.entries(grouped).map(([category, catRules]) => (
          <div key={category}>
            <div className="flex items-center gap-2 mb-2">
              <span className={clsx('px-2 py-0.5 rounded text-xs font-semibold', CATEGORY_COLORS[category] ?? 'bg-gray-100 text-gray-600')}>
                {category}
              </span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>
            <ul className="space-y-2">
              {catRules.map((rule) => (
                <li key={rule.id} className="rounded-lg border border-gray-100 p-3 hover:border-gray-200 transition-colors">
                  <div className="flex items-start gap-2">
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold text-gray-800">{rule.name}</span>
                        <span className="text-xs text-gray-400 font-mono">[{rule.id}]</span>
                      </div>
                      <p className="text-xs text-gray-500">{rule.description}</p>
                      {rule.example_before && (
                        <div className="flex items-center gap-2 mt-1.5">
                          <code className="text-xs bg-red-50 text-red-700 px-1.5 py-0.5 rounded font-mono">
                            {rule.example_before}
                          </code>
                          <span className="text-gray-400 text-xs">→</span>
                          <code className="text-xs bg-green-50 text-green-700 px-1.5 py-0.5 rounded font-mono">
                            {rule.example_after}
                          </code>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
