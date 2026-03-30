'use client';

import { Clock, Download, Trash2, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { SessionEntry } from '@/types';
import clsx from 'clsx';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface SessionHistoryProps {
  entries: SessionEntry[];
  onReDownload: (entry: SessionEntry, exportType: 'cleaned' | 'errors') => void;
  onClear: () => void;
}

export default function SessionHistory({ entries, onReDownload, onClear }: SessionHistoryProps) {
  if (entries.length === 0) return null;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <h3 className="font-semibold text-gray-900 text-sm">Historique de session</h3>
          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full font-medium">
            {entries.length}
          </span>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Vider
        </button>
      </div>

      <div className="divide-y divide-gray-100">
        {entries.map((entry) => (
          <div key={entry.id} className="p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-900 truncate">
                    {entry.file_name}
                  </span>
                  <span className={clsx(
                    'px-2 py-0.5 rounded text-xs font-semibold flex-shrink-0',
                    entry.clean_type === 'size_range_us'
                      ? 'bg-purple-50 text-purple-700'
                      : 'bg-brand-50 text-brand-700'
                  )}>
                    {entry.clean_type}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mb-2">
                  {format(new Date(entry.processed_at), 'dd MMM yyyy à HH:mm', { locale: fr })}
                </p>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-success-700">
                    <CheckCircle className="w-3 h-3" />
                    {entry.stats.valid}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-warning-700">
                    <AlertTriangle className="w-3 h-3" />
                    {entry.stats.corrected}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-error-700">
                    <XCircle className="w-3 h-3" />
                    {entry.stats.invalid}
                  </span>
                  <span className="text-xs text-gray-400">/ {entry.stats.total}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => onReDownload(entry, 'cleaned')}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-brand-700
                             bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors"
                  title="Télécharger fichier nettoyé"
                >
                  <Download className="w-3 h-3" />
                  Nettoyé
                </button>
                <button
                  onClick={() => onReDownload(entry, 'errors')}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-error-700
                             bg-error-50 hover:bg-red-100 rounded-lg transition-colors"
                  title="Télécharger rapport d'erreurs"
                >
                  <Download className="w-3 h-3" />
                  Erreurs
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
