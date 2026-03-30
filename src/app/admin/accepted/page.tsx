'use client';

import { useState, useMemo } from 'react';
import { useAcceptedValues } from '@/contexts/AcceptedValuesContext';
import { CleanType } from '@/types';
import {
  CheckCircle2,
  Trash2,
  Search,
  RotateCcw,
  ShieldCheck,
  Filter,
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import clsx from 'clsx';

const TYPE_COLORS: Record<CleanType, string> = {
  size_range: 'bg-brand-50 text-brand-700 border-brand-200',
  size_range_us: 'bg-purple-50 text-purple-700 border-purple-200',
};

type FilterType = 'all' | CleanType;

export default function AcceptedValuesPage() {
  const { acceptedList, unaccept, clearAll } = useAcceptedValues();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<FilterType>('all');

  const filtered = useMemo(() => {
    let data = acceptedList;
    if (typeFilter !== 'all') data = data.filter((v) => v.clean_type === typeFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      data = data.filter(
        (v) =>
          v.original_value.toLowerCase().includes(q) ||
          (v.sub_name ?? '').toLowerCase().includes(q) ||
          (v.detected_category ?? '').toLowerCase().includes(q)
      );
    }
    return data;
  }, [acceptedList, search, typeFilter]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-5 h-5 text-gray-400" />
            <h1 className="text-2xl font-bold text-gray-900">Valeurs acceptées</h1>
            <span className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded-full text-sm font-semibold">
              {acceptedList.length}
            </span>
          </div>
          <p className="text-sm text-gray-500">
            Ces valeurs ont été validées manuellement. Elles ne seront plus remontées comme erreurs lors des prochains cleans.
            Supprimez une entrée pour qu'elle soit à nouveau signalée.
          </p>
        </div>

        {acceptedList.length > 0 && (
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
                  <span className={clsx('ml-1 text-xs', typeFilter === t ? 'opacity-60' : 'text-gray-400')}>
                    ({t === 'all' ? acceptedList.length : acceptedList.filter((v) => v.clean_type === t).length})
                  </span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher une valeur…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field pl-8 py-1.5 text-xs w-full"
                />
              </div>
              <button
                onClick={() => { if (confirm('Retirer toutes les valeurs acceptées ?')) clearAll(); }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 rounded-lg transition-colors font-medium flex-shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Tout retirer
              </button>
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="card p-16 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
              <ShieldCheck className="w-8 h-8 text-gray-200" />
            </div>
            <p className="text-base font-semibold text-gray-400 mb-1">
              {acceptedList.length === 0 ? 'Aucune valeur acceptée' : 'Aucun résultat'}
            </p>
            <p className="text-sm text-gray-300 max-w-xs">
              {acceptedList.length === 0
                ? 'Cliquez sur "Valider" depuis les résultats d\'un clean pour ajouter des valeurs ici.'
                : 'Modifiez votre recherche ou vos filtres.'}
            </p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Valeur originale</th>
                  <th className="table-header">Module</th>
                  <th className="table-header">Catégorie</th>
                  <th className="table-header">sub_name</th>
                  <th className="table-header">Acceptée le</th>
                  <th className="table-header w-16 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-cell">
                      <span className="font-mono text-xs bg-green-50 text-green-800 px-2 py-1 rounded font-medium">
                        {v.original_value || '—'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={clsx('px-2 py-0.5 rounded border text-xs font-mono font-semibold', TYPE_COLORS[v.clean_type])}>
                        {v.clean_type}
                      </span>
                    </td>
                    <td className="table-cell text-xs text-gray-500">
                      {v.detected_category ?? '—'}
                    </td>
                    <td className="table-cell max-w-[160px]">
                      <span className="text-xs text-gray-500 truncate block" title={v.sub_name}>
                        {v.sub_name || '—'}
                      </span>
                    </td>
                    <td className="table-cell text-xs text-gray-400 whitespace-nowrap">
                      {format(new Date(v.accepted_at), "dd MMM yyyy HH:mm", { locale: fr })}
                    </td>
                    <td className="table-cell text-center">
                      <button
                        onClick={() => unaccept(v.id)}
                        title="Retirer — la valeur sera à nouveau signalée"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-red-50 hover:bg-red-100
                                   text-red-600 rounded-lg text-xs font-medium transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Retirer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {acceptedList.length > 0 && (
          <p className="text-xs text-gray-400 text-center mt-4">
            <CheckCircle2 className="inline w-3.5 h-3.5 mr-1 text-green-400" />
            {acceptedList.length} valeur{acceptedList.length > 1 ? 's' : ''} acceptée{acceptedList.length > 1 ? 's' : ''} —
            ces valeurs sont ignorées lors des prochains cleans.
          </p>
        )}
      </div>
    </div>
  );
}
