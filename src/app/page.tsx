import Link from 'next/link';
import { ArrowRight, Zap, Shield, BarChart3, Download, Clock, Settings } from 'lucide-react';

const CLEAN_MODULES = [
  {
    href: '/size-range',
    label: 'CLEAN size_range',
    tag: 'size_range',
    description:
      'Nettoyage et validation des tailles produits : dimensions, tailles lettres, âges, pointures, vitesses, pouces, sacs de couchage, séparateurs.',
    rules: ['Dimensions (15x20 cm)', 'XXL → 2XL, XXXL → 3XL', 'Pointures chaussures', 'Sacs de couchage', 'Âges, vitesses, pouces'],
    color: 'brand',
    available: true,
  },
  {
    href: '/size-range-us',
    label: 'CLEAN size_range_us',
    tag: 'size_range_us',
    description:
      'Nettoyage des tailles US avec détection automatique de catégorie (male/female/mixed/junior) et validation du format par genre.',
    rules: ['Format homme : 7 ou 10.5', 'Format femme : 13 W', 'Format mixte : 8 M / 7 W', 'Format junior : 6 K', 'Auto-correction virgule, W/K'],
    color: 'purple',
    available: true,
  },
  {
    href: '#',
    label: 'CLEAN color',
    tag: 'color',
    description: 'Module de nettoyage des couleurs produits. Bientôt disponible.',
    rules: [],
    color: 'gray',
    available: false,
  },
  {
    href: '#',
    label: 'CLEAN size',
    tag: 'size',
    description: 'Module de nettoyage des tailles génériques. Bientôt disponible.',
    rules: [],
    color: 'gray',
    available: false,
  },
];

const FEATURES = [
  { icon: Shield, label: 'Détection intelligente', desc: 'Erreurs identifiées avec règle et raison' },
  { icon: Zap, label: 'Auto-correction', desc: 'Corrections automatiques quand possible' },
  { icon: Download, label: 'Export XLSX', desc: "Fichier nettoyé + rapport d'erreurs" },
  { icon: BarChart3, label: 'Statistiques', desc: 'Compteurs valide / corrigé / invalide' },
  { icon: Clock, label: 'Historique session', desc: 'Re-téléchargement en un clic' },
  { icon: Settings, label: 'Règles transparentes', desc: 'Documentation intégrée des règles' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-brand-50 text-brand-700 rounded-full text-xs font-semibold mb-6 border border-brand-200">
            <Zap className="w-3.5 h-3.5" />
            Fast Cleaner — Plateforme de nettoyage produits
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            Nettoyez vos fichiers produits
            <br />
            <span className="text-brand-600">en quelques secondes</span>
          </h1>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
            Importez vos fichiers CSV ou XLSX, détectez les anomalies, corrigez automatiquement les valeurs et exportez des rapports propres.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/size-range" className="btn-primary text-base px-6 py-3">
              CLEAN size_range
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/size-range-us" className="btn-secondary text-base px-6 py-3">
              CLEAN size_range_us
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Modules */}
        <div className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Modules disponibles</h2>
          <p className="text-sm text-gray-500 mb-6">
            Chaque module est dédié à un type de champ produit avec ses règles métier spécifiques.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CLEAN_MODULES.map((mod) => (
              <div
                key={mod.tag}
                className={`card p-6 relative overflow-hidden transition-all ${
                  mod.available ? 'hover:shadow-md hover:-translate-y-0.5' : 'opacity-60'
                }`}
              >
                {/* Background accent */}
                <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 -translate-y-8 translate-x-8 ${
                  mod.color === 'brand' ? 'bg-brand-400' :
                  mod.color === 'purple' ? 'bg-purple-400' : 'bg-gray-400'
                }`} />

                <div className="relative">
                  <div className="flex items-start justify-between mb-3">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold ${
                      mod.color === 'brand' ? 'bg-brand-50 text-brand-700' :
                      mod.color === 'purple' ? 'bg-purple-50 text-purple-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {mod.tag}
                    </span>
                    {!mod.available && (
                      <span className="text-xs text-gray-400 font-medium">Bientôt</span>
                    )}
                  </div>

                  <h3 className="font-bold text-gray-900 mb-2">{mod.label}</h3>
                  <p className="text-sm text-gray-500 mb-4">{mod.description}</p>

                  {mod.rules.length > 0 && (
                    <ul className="space-y-1 mb-5">
                      {mod.rules.map((rule) => (
                        <li key={rule} className="flex items-center gap-2 text-xs text-gray-500">
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                            mod.color === 'brand' ? 'bg-brand-400' : 'bg-purple-400'
                          }`} />
                          {rule}
                        </li>
                      ))}
                    </ul>
                  )}

                  {mod.available ? (
                    <Link
                      href={mod.href}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                        mod.color === 'brand'
                          ? 'bg-brand-600 text-white hover:bg-brand-700'
                          : 'bg-purple-600 text-white hover:bg-purple-700'
                      }`}
                    >
                      Ouvrir le module
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-gray-100 text-gray-400 cursor-not-allowed">
                      Bientôt disponible
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-6">Fonctionnalités</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.label} className="card p-4 text-center">
                  <div className="w-9 h-9 bg-brand-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-4 h-4 text-brand-600" />
                  </div>
                  <p className="text-xs font-semibold text-gray-900 mb-1">{feat.label}</p>
                  <p className="text-xs text-gray-400">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Format info */}
        <div className="mt-8 card p-6 bg-gray-900 border-gray-800">
          <h2 className="text-sm font-semibold text-white mb-3">Format de fichier attendu</h2>
          <p className="text-xs text-gray-400 mb-4">
            Colonnes recommandées (le système reste fonctionnel si certaines sont absentes) :
          </p>
          <div className="flex flex-wrap gap-2">
            {['message', 'sub_name', 'attribute_code', 'family', 'family_name', 'sub_family', 'sub_family_name', 'category', 'category_name', 'username', 'created_at', 'sub_id'].map((col) => (
              <code key={col} className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded font-mono">
                {col}
              </code>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
