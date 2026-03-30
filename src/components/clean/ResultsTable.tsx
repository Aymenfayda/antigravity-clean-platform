'use client';

import { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, Eye, CheckCircle2, XCircle } from 'lucide-react';
import { SizeRangeUsResult, SizeRangeResult, FilterStatus, CleanType } from '@/types';
import StatusBadge from '@/components/ui/Badge';
import { useAcceptedValues, AcceptedValue } from '@/contexts/AcceptedValuesContext';
import clsx from 'clsx';

type AnyResult = SizeRangeUsResult | SizeRangeResult;

function isUsResult(r: AnyResult): r is SizeRangeUsResult {
  return 'detected_category' in r;
}

function makeId() { return Math.random().toString(36).slice(2); }

interface ResultsTableProps {
  results: AnyResult[];
  onRowClick: (result: AnyResult) => void;
  type: CleanType;
}

const PAGE_SIZE = 25;

const FILTER_OPTS: { label: string; value: FilterStatus }[] = [
  { label: 'Tous',      value: 'all'      },
  { label: 'Valides',   value: 'valid'    },
  { label: 'Corrigés',  value: 'corrected'},
  { label: 'Invalides', value: 'invalid'  },
  { label: 'Acceptés',  value: 'accepted' },
];

export default function ResultsTable({ results, onRowClick, type }: ResultsTableProps) {
  const [filter, setFilter]   = useState<FilterStatus>('all');
  const [search, setSearch]   = useState('');
  const [page, setPage]       = useState(1);
  const { accept, isAccepted } = useAcceptedValues();

  // Apply accepted overrides for display
  const displayResults = useMemo(() =>
    results.map((r) =>
      r.status !== 'valid' && isAccepted(r.original_value, type)
        ? { ...r, status: 'accepted' as const }
        : r
    ),
    [results, type, isAccepted]
  );

  const filtered = useMemo(() => {
    let data = displayResults;
    if (filter !== 'all') data = data.filter((r) => r.status === filter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      data = data.filter(
        (r) =>
          r.original_value.toLowerCase().includes(q) ||
          r.cleaned_value.toLowerCase().includes(q) ||
          (r.row.sub_name ?? '').toLowerCase().includes(q) ||
          (r.row.sub_id ?? '').toLowerCase().includes(q) ||
          (isUsResult(r) ? r.detected_category : r.errors.map((e) => e.message).join(' '))
            .toLowerCase().includes(q)
      );
    }
    return data;
  }, [displayResults, filter, search]);

  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFilterChange = (f: FilterStatus) => { setFilter(f); setPage(1); };
  const handleSearch       = (q: string)        => { setSearch(q); setPage(1); };

  const counts = useMemo(() => ({
    all:       displayResults.length,
    valid:     displayResults.filter((r) => r.status === 'valid').length,
    corrected: displayResults.filter((r) => r.status === 'corrected').length,
    invalid:   displayResults.filter((r) => r.status === 'invalid').length,
    accepted:  displayResults.filter((r) => r.status === 'accepted').length,
  }), [displayResults]);

  const handleAccept = (e: React.MouseEvent, result: AnyResult) => {
    e.stopPropagation();
    const entry: AcceptedValue = {
      id: makeId(),
      original_value: result.original_value,
      clean_type: type,
      detected_category: isUsResult(result) ? result.detected_category : undefined,
      sub_name: result.row.sub_name ?? undefined,
      accepted_at: new Date().toISOString(),
    };
    accept(entry);
  };

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-1 flex-wrap">
          {FILTER_OPTS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleFilterChange(opt.value)}
              className={clsx(
                'px-3 py-1 rounded-lg text-xs font-medium transition-colors',
                filter === opt.value
                  ? 'bg-brand-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {opt.label}
              <span className={clsx(
                'ml-1.5 px-1.5 py-0.5 rounded text-xs',
                filter === opt.value ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-500'
              )}>
                {counts[opt.value]}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-60">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="input-field pl-8 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="table-header w-12">#</th>
              <th className="table-header">Valeur originale</th>
              <th className="table-header">Valeur nettoyée</th>
              {type === 'size_range_us' && <th className="table-header">Catégorie</th>}
              <th className="table-header">sub_name</th>
              <th className="table-header">Statut</th>
              <th className="table-header">Notes</th>
              <th className="table-header text-center w-40">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-400">
                  Aucun résultat
                </td>
              </tr>
            ) : (
              paginated.map((result) => {
                const alreadyAccepted = result.status === 'accepted';
                const canValidate     = result.status === 'corrected' || result.status === 'invalid';

                return (
                  <tr
                    key={result.row_index}
                    className={clsx(
                      'transition-colors cursor-pointer',
                      alreadyAccepted ? 'bg-indigo-50/30 hover:bg-indigo-50/60' : 'hover:bg-gray-50'
                    )}
                    onClick={() => onRowClick(result)}
                  >
                    <td className="table-cell text-gray-400 text-xs font-mono">
                      {result.row_index + 1}
                    </td>

                    <td className="table-cell max-w-[160px]">
                      <span className="font-mono text-xs text-gray-600 truncate block" title={result.original_value}>
                        {result.original_value || '—'}
                      </span>
                    </td>

                    <td className="table-cell max-w-[160px]">
                      <span
                        className={clsx(
                          'font-mono text-xs truncate block font-medium',
                          result.status === 'valid'    ? 'text-success-700' :
                          result.status === 'accepted' ? 'text-indigo-700'  :
                          result.status === 'corrected'? 'text-warning-700' : 'text-error-700'
                        )}
                        title={result.cleaned_value}
                      >
                        {result.cleaned_value || '—'}
                      </span>
                    </td>

                    {isUsResult(result) && (
                      <td className="table-cell text-xs text-gray-500">
                        {result.detected_category}
                      </td>
                    )}

                    <td className="table-cell max-w-[140px]">
                      <span className="text-xs text-gray-500 truncate block" title={result.row.sub_name}>
                        {result.row.sub_name || '—'}
                      </span>
                    </td>

                    <td className="table-cell">
                      <StatusBadge status={result.status} />
                    </td>

                    <td className="table-cell max-w-[180px]">
                      <span className="text-xs text-gray-500 truncate block">
                        {isUsResult(result)
                          ? (result.corrected_by_rule || result.reason || '—')
                          : (result.errors[0]?.message ?? result.correction_notes[0] ?? '—')}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="table-cell" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-1.5">
                        {alreadyAccepted ? (
                          /* Already accepted — show neutral state */
                          <span className="flex items-center gap-1 text-xs text-indigo-600 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Accepté
                          </span>
                        ) : canValidate ? (
                          <>
                            {/* Valider */}
                            <button
                              onClick={(e) => handleAccept(e, result)}
                              title="Valider — ne plus remonter cette valeur"
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-green-50 hover:bg-green-100
                                         text-green-700 rounded-lg text-xs font-medium transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Valider
                            </button>
                            {/* Pas validé — juste visuel, confirme l'erreur */}
                            <button
                              onClick={(e) => { e.stopPropagation(); onRowClick(result); }}
                              title="Voir détail — confirmer l'erreur"
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 hover:bg-red-100
                                         text-red-600 rounded-lg text-xs font-medium transition-colors"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Invalide
                            </button>
                          </>
                        ) : (
                          /* Valid row — detail only */
                          <button
                            onClick={(e) => { e.stopPropagation(); onRowClick(result); }}
                            className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            {filtered.length} résultats — page {page} / {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-ghost p-2 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const start   = Math.max(1, Math.min(page - 2, totalPages - 4));
              const pageNum = start + i;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={clsx(
                    'w-8 h-8 rounded-lg text-xs font-medium transition-colors',
                    page === pageNum ? 'bg-brand-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                  )}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-ghost p-2 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
