'use client';

import { useState, useRef } from 'react';
import { useRulesConfig } from '@/contexts/RulesConfigContext';
import { AppRulesConfig } from '@/types/rules';
import { DEFAULT_RULES_CONFIG } from '@/lib/rules/defaultConfig';
import KeywordListEditor from '@/components/admin/KeywordListEditor';
import MappingEditor from '@/components/admin/MappingEditor';
import ShoeBoundsEditor from '@/components/admin/ShoeBoundsEditor';
import {
  Settings,
  Download,
  Upload,
  RotateCcw,
  Save,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  X,
  Copy,
} from 'lucide-react';
import clsx from 'clsx';

function Section({
  title,
  badge,
  children,
  defaultOpen = true,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900 text-sm">{title}</span>
          {badge && (
            <span className="px-2 py-0.5 bg-brand-50 text-brand-700 rounded text-xs font-mono font-semibold">
              {badge}
            </span>
          )}
        </div>
        {open ? (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-400" />
        )}
      </button>
      {open && <div className="p-5 pt-0 space-y-5 border-t border-gray-100">{children}</div>}
    </div>
  );
}

export default function AdminRulesPage() {
  const { config, updateConfig, resetToDefaults, isCustomized } = useRulesConfig();
  const [localConfig, setLocalConfig] = useState<AppRulesConfig>(config);
  const [saved, setSaved] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [showPastePanel, setShowPastePanel] = useState(false);
  const [pasteValue, setPasteValue] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const update = <K extends keyof AppRulesConfig>(section: K, value: AppRulesConfig[K]) => {
    setLocalConfig((prev) => ({ ...prev, [section]: value }));
    setSaved(false);
  };

  const updateUs = (field: keyof AppRulesConfig['size_range_us'], value: string[]) => {
    update('size_range_us', { ...localConfig.size_range_us, [field]: value });
  };

  const updateRange = <K extends keyof AppRulesConfig['size_range']>(
    field: K,
    value: AppRulesConfig['size_range'][K]
  ) => {
    update('size_range', { ...localConfig.size_range, [field]: value });
  };

  const handleSave = () => {
    updateConfig(localConfig);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    if (!confirm('Réinitialiser toutes les règles aux valeurs par défaut ?')) return;
    resetToDefaults();
    setLocalConfig(DEFAULT_RULES_CONFIG);
    setSaved(false);
  };

  const handleExport = () => {
    const json = JSON.stringify(localConfig, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fast_cleaner_rules_v${localConfig.version ?? 1}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      applyJsonString(ev.target?.result as string);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const applyJsonString = (raw: string) => {
    setImportError(null);
    try {
      const parsed = JSON.parse(raw) as AppRulesConfig;
      if (!parsed.size_range_us || !parsed.size_range) {
        setImportError('JSON invalide : structure attendue manquante (size_range_us et size_range requis).');
        return;
      }
      setLocalConfig(parsed);
      setSaved(false);
      setShowPastePanel(false);
      setPasteValue('');
    } catch {
      setImportError('JSON invalide : impossible de parser le contenu.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Settings className="w-5 h-5 text-gray-400" />
            <h1 className="text-2xl font-bold text-gray-900">Gestion des règles</h1>
            {isCustomized && (
              <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-semibold">
                Personnalisé
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500">
            Modifiez les règles métier sans toucher au code. Les changements s'appliquent immédiatement au prochain clean.
          </p>
        </div>

        {/* Action bar */}
        <div className="card p-3 mb-6 flex flex-wrap items-center gap-2 justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={handleExport} className="btn-secondary py-1.5 text-xs">
              <Download className="w-3.5 h-3.5" />
              Exporter JSON
            </button>
            <button onClick={() => fileRef.current?.click()} className="btn-secondary py-1.5 text-xs">
              <Upload className="w-3.5 h-3.5" />
              Importer fichier
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="sr-only" />
            <button
              onClick={() => { setShowPastePanel((v) => !v); setImportError(null); }}
              className={clsx('btn-secondary py-1.5 text-xs', showPastePanel && 'bg-brand-50 border-brand-300 text-brand-700')}
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              Coller JSON
            </button>
            <button
              onClick={handleReset}
              className="btn-ghost py-1.5 text-xs text-gray-500 hover:text-red-600"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
          </div>
          <button
            onClick={handleSave}
            className={clsx(
              'btn-primary py-1.5 text-xs transition-all',
              saved && 'bg-success-700 hover:bg-success-700'
            )}
          >
            {saved ? (
              <><CheckCircle className="w-3.5 h-3.5" />Sauvegardé</>
            ) : (
              <><Save className="w-3.5 h-3.5" />Sauvegarder</>
            )}
          </button>
        </div>

        {importError && (
          <div className="card p-3 mb-4 border-red-200 bg-red-50 flex items-center gap-2 text-xs text-red-700">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {importError}
          </div>
        )}

        {/* Paste JSON panel */}
        {showPastePanel && (
          <div className="card p-5 mb-5 border-brand-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ClipboardPaste className="w-4 h-4 text-brand-600" />
                <span className="font-semibold text-gray-900 text-sm">Coller une configuration JSON</span>
              </div>
              <button onClick={() => { setShowPastePanel(false); setPasteValue(''); setImportError(null); }}>
                <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Collez directement le contenu JSON d'une configuration exportée précédemment.
              La structure <code className="bg-gray-100 px-1 rounded">size_range_us</code> et <code className="bg-gray-100 px-1 rounded">size_range</code> doit être présente.
            </p>
            <textarea
              value={pasteValue}
              onChange={(e) => setPasteValue(e.target.value)}
              placeholder={'{\n  "size_range_us": { ... },\n  "size_range": { ... }\n}'}
              className="w-full h-48 input-field font-mono text-xs resize-y"
              spellCheck={false}
            />
            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={() => applyJsonString(pasteValue)}
                disabled={!pasteValue.trim()}
                className="btn-primary py-1.5 text-xs disabled:opacity-40"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                Appliquer la config
              </button>
              <button
                onClick={() => {
                  const json = JSON.stringify(localConfig, null, 2);
                  navigator.clipboard.writeText(json).then(() => {
                    setPasteValue(json);
                  });
                }}
                className="btn-secondary py-1.5 text-xs"
                title="Copier la configuration actuelle dans le presse-papier"
              >
                <Copy className="w-3.5 h-3.5" />
                Copier config actuelle
              </button>
              <button
                onClick={() => { setPasteValue(''); setImportError(null); }}
                className="btn-ghost text-xs"
              >
                Effacer
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {/* ── size_range_us ─────────────────────────────── */}
          <Section title="Mots-clés de catégorie" badge="size_range_us">
            <p className="text-xs text-gray-500 -mt-2">
              Ces mots-clés sont recherchés dans <code className="bg-gray-100 px-1 rounded">sub_name</code> pour détecter la catégorie (genre).
            </p>
            <KeywordListEditor
              label="Junior / Enfant / Baby"
              description="Détecte la catégorie junior"
              keywords={localConfig.size_range_us.junior_keywords}
              onChange={(v) => updateUs('junior_keywords', v)}
            />
            <KeywordListEditor
              label="Femme / Female"
              description="Détecte la catégorie female"
              keywords={localConfig.size_range_us.female_keywords}
              onChange={(v) => updateUs('female_keywords', v)}
            />
            <KeywordListEditor
              label="Homme / Male"
              description="Détecte la catégorie male"
              keywords={localConfig.size_range_us.male_keywords}
              onChange={(v) => updateUs('male_keywords', v)}
            />
            <KeywordListEditor
              label="Mixte / Unisex"
              description="Détecte la catégorie mixed"
              keywords={localConfig.size_range_us.mixed_keywords}
              onChange={(v) => updateUs('mixed_keywords', v)}
            />
          </Section>

          {/* ── size_range — mots-clés chaussures ─────────── */}
          <Section title="Mots-clés produits chaussures" badge="size_range">
            <p className="text-xs text-gray-500 -mt-2">
              Si <code className="bg-gray-100 px-1 rounded">sub_name</code> contient un de ces mots, la validation des pointures est activée.
            </p>
            <KeywordListEditor
              label="Mots-clés chaussures"
              keywords={localConfig.size_range.shoe_keywords}
              onChange={(v) => updateRange('shoe_keywords', v)}
            />
          </Section>

          {/* ── Bornes pointures ─────────────────────────── */}
          <Section title="Bornes des pointures" badge="size_range">
            <ShoeBoundsEditor
              bounds={localConfig.size_range.shoe_bounds}
              onChange={(v) => updateRange('shoe_bounds', v)}
            />
          </Section>

          {/* ── Genre chaussures ──────────────────────────── */}
          <Section title="Mots-clés genre & segment (chaussures)" badge="size_range" defaultOpen={false}>
            <p className="text-xs text-gray-500 -mt-2">
              Utilisés pour déterminer le genre et le segment (baby/junior/adult) lors de la validation des pointures.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <KeywordListEditor label="Femme" keywords={localConfig.size_range.female_keywords} onChange={(v) => updateRange('female_keywords', v)} />
              <KeywordListEditor label="Homme" keywords={localConfig.size_range.male_keywords} onChange={(v) => updateRange('male_keywords', v)} />
              <KeywordListEditor label="Mixte" keywords={localConfig.size_range.mixed_keywords} onChange={(v) => updateRange('mixed_keywords', v)} />
              <KeywordListEditor label="Baby" keywords={localConfig.size_range.baby_keywords} onChange={(v) => updateRange('baby_keywords', v)} />
              <KeywordListEditor label="Junior / Enfant" keywords={localConfig.size_range.junior_keywords} onChange={(v) => updateRange('junior_keywords', v)} />
            </div>
          </Section>

          {/* ── Mappings tailles lettres ──────────────────── */}
          <Section title="Corrections tailles lettres" badge="size_range">
            <p className="text-xs text-gray-500 -mt-2">
              Chaque entrée définit une correction automatique. Ex : <code className="bg-gray-100 px-1 rounded">XXL → 2XL</code>.
              La correspondance est sensible à la casse (majuscules recommandées).
            </p>
            <MappingEditor
              label="Mappings"
              mapping={localConfig.size_range.letter_size_map}
              onChange={(v) => updateRange('letter_size_map', v)}
            />
          </Section>

          {/* ── Sac de couchage ───────────────────────────── */}
          <Section title="Sacs de couchage" badge="size_range" defaultOpen={false}>
            <KeywordListEditor
              label="Mots-clés famille sac de couchage"
              description="Recherché dans family, family_name, sub_family, sub_family_name, category_name"
              keywords={localConfig.size_range.sleeping_bag_keywords}
              onChange={(v) => updateRange('sleeping_bag_keywords', v)}
            />
            <KeywordListEditor
              label="Tailles autorisées"
              description="Seules ces valeurs sont acceptées pour les sacs de couchage (casse exacte)"
              keywords={localConfig.size_range.sleeping_bag_allowed_sizes}
              onChange={(v) => updateRange('sleeping_bag_allowed_sizes', v)}
            />
          </Section>

          {/* ── Info version ──────────────────────────────── */}
          <div className="text-xs text-gray-400 text-center py-2">
            Version {localConfig.version} · Modifié le {new Date(localConfig.updated_at).toLocaleString('fr-FR')}
            {' · '}Les règles sont sauvegardées dans votre navigateur (localStorage).
          </div>
        </div>
      </div>
    </div>
  );
}
