'use client';

import { X, ArrowRight } from 'lucide-react';
import { SizeRangeUsResult, SizeRangeResult } from '@/types';
import StatusBadge from '@/components/ui/Badge';
import clsx from 'clsx';

type AnyResult = SizeRangeUsResult | SizeRangeResult;

function isUsResult(r: AnyResult): r is SizeRangeUsResult {
  return 'detected_category' in r;
}

interface RowDetailModalProps {
  result: AnyResult | null;
  onClose: () => void;
}

function DataRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  if (!value) return null;
  return (
    <div className="flex gap-3 py-2 border-b border-gray-100 last:border-0">
      <span className="text-xs text-gray-500 w-36 flex-shrink-0 pt-0.5">{label}</span>
      <span className={clsx('text-sm text-gray-900 break-all', mono && 'font-mono')}>{value}</span>
    </div>
  );
}

export default function RowDetailModal({ result, onClose }: RowDetailModalProps) {
  if (!result) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 modal-backdrop bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-gray-900">
              Ligne {result.row_index + 1}
            </span>
            <StatusBadge status={result.status} />
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 scrollbar-thin">
          {/* Value comparison */}
          <div className="p-5 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Transformation
            </p>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400 mb-1">Valeur originale</p>
                <p className="text-sm font-mono font-medium text-gray-700 truncate">
                  {result.original_value || '—'}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400 mb-1">Valeur nettoyée</p>
                <p className={clsx(
                  'text-sm font-mono font-medium truncate',
                  result.status === 'valid' ? 'text-success-700' :
                  result.status === 'corrected' ? 'text-warning-700' : 'text-error-700'
                )}>
                  {result.cleaned_value || '—'}
                </p>
              </div>
            </div>
          </div>

          {/* US-specific info */}
          {isUsResult(result) && (
            <div className="p-5 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Analyse size_range_us
              </p>
              <div className="space-y-0">
                <DataRow label="Taille extraite" value={result.extracted_size} mono />
                <DataRow label="Catégorie détectée" value={result.detected_category} />
                <DataRow label="Raison" value={result.reason} />
                <DataRow label="Règle appliquée" value={result.corrected_by_rule} mono />
              </div>
            </div>
          )}

          {/* Range-specific info */}
          {!isUsResult(result) && (
            <div className="p-5 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Analyse size_range
              </p>
              {result.correction_notes.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-2">Corrections appliquées</p>
                  <ul className="space-y-1">
                    {result.correction_notes.map((note, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-warning-700 bg-warning-50 rounded-lg px-3 py-1.5">
                        <span className="mt-0.5">•</span>
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {result.errors.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">Erreurs détectées</p>
                  <ul className="space-y-1">
                    {result.errors.map((err, i) => (
                      <li key={i} className="text-xs text-error-700 bg-error-50 rounded-lg px-3 py-2">
                        <span className="font-semibold">[{err.rule_id}]</span> {err.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {result.correction_notes.length === 0 && result.errors.length === 0 && (
                <p className="text-sm text-success-700">Valeur valide, aucune modification.</p>
              )}
            </div>
          )}

          {/* Raw row data */}
          <div className="p-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Données brutes
            </p>
            <div className="space-y-0">
              {Object.entries(result.row)
                .filter(([, v]) => v !== undefined && v !== '')
                .map(([key, value]) => (
                  <DataRow key={key} label={key} value={String(value)} mono={key === 'message'} />
                ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-200">
          <button onClick={onClose} className="btn-secondary w-full justify-center">
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
