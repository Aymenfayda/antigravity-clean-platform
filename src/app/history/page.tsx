'use client';

import { useState, useMemo } from 'react';
import { useHistory, HistoryEntry } from '@/contexts/HistoryContext';
import { reDownloadCleaned, reDownloadErrors } from '@/lib/exporters/clientExporter';
import {
  Clock,
  Trash2,
  Download,
  Search,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Hash,
  FileText,
  Filter,
  BarChart3,
} from 'lucide-react';
import { CleanType } from '@/types';
import clsx from 'clsx';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

type FilterType = 'all' | CleanType;

const TYPE_LABELS: Record<CleanType, string> = {
  size_range: 'size_range',
  size_range_us: 'size_range_us',
};
const TYPE_COLORS: Record<CleanType, string> = {
  size_range: 'bg-brand-50 text-brand-700 border-brand-200',
  size_range_us: 'bg-purple-50 text-purple-700 border-purple-200',
};

function StatPill({ icon: Icon, value, color }: { icon: React.ElementType; value: number; color: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 text-xs font-medium', color)}>
      <Icon className="w-3 h-3" />
      {value.toLocaleString()}
    </span>
  );
}

function EntryCard({ entry, onDelete }: { entry: HistoryEntry; onDelete: () => void }) {
  const [downloading, setDownloading] = useState<'cleaned' | 'errors' | null>(null);
  const hasResults = !!(entry.results_us?.length || entry.results_range?.length);

  const handleDownload = async (type: 'cleaned' | 'errors') => {
    setDownloading(type);
    try {
      if (type === 'cleaned') await reDownloadCleaned(entry as Parameters<typeof reDownloadCleaned>[0]);
      else await reDownloadErrors(entry as Parameters<typeof reDownloadErrors>[0]);
    } catch {
      alert('Erreur lors du téléchargement. Relancez le fichier pour régénérer les exports.');
    } finally {
      setDownloading(null);
    }
  };

  const pctValid = entry.stats.total ? Math.round((entry.stats.valid / entry.stats.total) * 100) : 0;
  const pctCorrected = entry.stats.total ? Math.round((entry.stats.corrected / entry.stats.total) * 100) : 0;
  const pctInvalid = entry.stats.total ? Math.round((entry.stats.invalid / entry.stats.total) * 100) : 0;

  return (
    <div className="card p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        {/* File icon */}
        <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <FileText className="w-5 h-5 text-gray-400" />
        </div>

        {/* Main info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 text-sm truncate" title={entry.file_name}>
                {entry.file_name}
              </p>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className={clsx('px-2 py-0.5 rounded border text-xs font-mono font-semibold', TYPE_COLORS[entry.clean_type])}>
                  {TYPE_LABELS[entry.clean_type]}
                </span>
                <span className="text-xs text-gray-400">
                  {format(new Date(entry.processed_at), "dd MMM yyyy 'à' HH:mm", { locale: fr })}
                </span>
                {entry.file_size && (
                  <span className="text-xs text-gray-400">
                    {(entry.file_size / 1024).toFixed(1)} KB
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={onDelete}
              className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
              title="Supprimer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Stats pills */}
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <StatPill icon={Hash} value={entry.stats.total} color="text-gray-500" />
            <StatPill icon={CheckCircle} value={entry.stats.valid} color="text-success-700" />
            <StatPill icon={AlertTriangle} value={entry.stats.corrected} color="text-warning-700" />
            <StatPill icon={XCircle} value={entry.stats.invalid} color="text-error-700" />
          </div>

          {/* Progress bar */}
          <div className="flex h-1.5 rounded-full overflow-hidden bg-gray-100 mb-3">
            <div className="bg-green-400 transition-all" style={{ width: `${pctValid}%` }} />
            <div className="bg-amber-400 transition-all" style={{ width: `${pctCorrected}%` }} />
            <div className="bg-red-400 transition-all" style={{ width: `${pctInvalid}%` }} />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {hasResults ? (
              <>
                <button
                  onClick={() => handleDownload('cleaned')}
                  disabled={downloading !== null}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 hover:bg-brand-100
                             text-brand-700 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                >
                  {downloading === 'cleaned'
                    ? <div className="w-3 h-3 border border-brand-400/30 border-t-brand-600 rounded-full animate-spin" />
                    : <Download className="w-3 h-3" />}
                  Fichier nettoyé
                </button>
                <button
                  onClick={() => handleDownload('errors')}
                  disabled={downloading !== null}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100
                             text-red-700 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                >
                  {downloading === 'errors'
                    ? <div className="w-3 h-3 border border-red-400/30 border-t-red-600 rounded-full animate-spin" />
                    : <Download className="w-3 h-3" />}
                  Rapport d'erreurs
                </button>
              </>
            ) : (
              <span className="text-xs text-gray-400 italic">
                Résultats non conservés — relancer le fichier pour exporter
              </span>
            )}
            {entry.missing_columns.length > 0 && (
              <span className="flex items-center gap-1 text-xs text-amber-600">
                <AlertTriangle className="w-3 h-3" />
                {entry.missing_columns.length} colonne(s) manquante(s)
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HistoryPage() {
  const { entries, removeEntry, clearHistory, totalProcessed } = useHistory();
  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let data = entries;
    if (typeFilter !== 'all') data = data.filter((e) => e.clean_type === typeFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      data = data.filter((e) => e.file_name.toLowerCase().includes(q));
    }
    return data;
  }, [entries, typeFilter, search]);

  // Aggregate stats
  const globalStats = useMemo(() => {
    const total = filtered.reduce((s, e) => s + e.stats.total, 0);
    const valid = filtered.reduce((s, e) => s + e.stats.valid, 0);
    const corrected = filtered.reduce((s, e) => s + e.stats.corrected, 0);
    const invalid = filtered.reduce((s, e) => s + e.stats.invalid, 0);
    return { total, valid, corrected, invalid };
  }, [filtered]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-gray-400" />
            <h1 className="text-2xl font-bold text-gray-900">Historique</h1>
            <span className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded-full text-sm font-semibold">
              {entries.length} fichier{entries.length > 1 ? 's' : ''}
            </span>
          </div>
          <p className="text-sm text-gray-500">
            Tous vos fichiers traités depuis ce navigateur.
            {totalProcessed > 0 && ` ${totalProcessed.toLocaleString()} lignes traitées au total.`}
          </p>
        </div>

        {/* Global summary */}
        {entries.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Total lignes', value: globalStats.total, icon: Hash, color: 'text-gray-600', bg: 'bg-gray-100' },
              { label: 'Valides', value: globalStats.valid, icon: CheckCircle, color: 'text-success-700', bg: 'bg-success-50' },
              { label: 'Corrigées', value: globalStats.corrected, icon: AlertTriangle, color: 'text-warning-700', bg: 'bg-warning-50' },
              { label: 'Invalides', value: globalStats.invalid, icon: XCircle, color: 'text-error-700', bg: 'bg-error-50' },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="card p-4 flex items-center gap-3">
                  <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', stat.bg)}>
                    <Icon className={clsx('w-4 h-4', stat.color)} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">{stat.label}</p>
                    <p className="text-lg font-bold text-gray-900">{stat.value.toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Filters + Search */}
        {entries.length > 0 && (
          <div className="card p-3 mb-5 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex items-center gap-1 flex-wrap">
              <Filter className="w-3.5 h-3.5 text-gray-400 mr-1" />
              {(['all', 'size_range', 'size_range_us'] as FilterType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={clsx(
                    'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                    typeFilter === t ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                  )}
                >
                  {t === 'all' ? 'Tous' : t}
                  <span className={clsx('ml-1.5 text-xs', typeFilter === t ? 'opacity-60' : 'text-gray-400')}>
                    ({t === 'all' ? entries.length : entries.filter((e) => e.clean_type === t).length})
                  </span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher un fichier…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field pl-8 py-1.5 text-xs w-full"
                />
              </div>
              <button
                onClick={() => { if (confirm('Vider tout l\'historique ?')) clearHistory(); }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 rounded-lg transition-colors font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Vider
              </button>
            </div>
          </div>
        )}

        {/* Entries */}
        {filtered.length === 0 ? (
          <div className="card p-16 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
              <BarChart3 className="w-8 h-8 text-gray-200" />
            </div>
            <p className="text-base font-semibold text-gray-400 mb-1">
              {entries.length === 0 ? 'Aucun fichier traité pour l\'instant' : 'Aucun résultat'}
            </p>
            <p className="text-sm text-gray-300">
              {entries.length === 0
                ? 'Lancez un clean sur un fichier pour voir apparaître votre historique ici.'
                : 'Modifiez votre recherche ou vos filtres.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                onDelete={() => removeEntry(entry.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
