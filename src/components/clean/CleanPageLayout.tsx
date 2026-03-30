'use client';

import { useState, useCallback } from 'react';
import { Play, Download, AlertCircle, Info, BarChart3, FileText } from 'lucide-react';
import { CleanType, SizeRangeUsResult, SizeRangeResult, ProcessingStats, SessionEntry } from '@/types';
import { reDownloadCleaned, reDownloadErrors } from '@/lib/exporters/clientExporter';
import { useRulesConfig } from '@/contexts/RulesConfigContext';
import { useHistory } from '@/contexts/HistoryContext';
import FileUploadZone from './FileUploadZone';
import StatsCards from './StatsCards';
import ResultsTable from './ResultsTable';
import RowDetailModal from './RowDetailModal';
import RulesPanel from './RulesPanel';
import SessionHistory from './SessionHistory';
import RuleErrorSummary from './RuleErrorSummary';
import clsx from 'clsx';

type AnyResult = SizeRangeUsResult | SizeRangeResult;

interface CleanPageLayoutProps {
  type: CleanType;
  title: string;
  description: string;
  color: 'blue' | 'purple';
}

function generateId() {
  return Math.random().toString(36).slice(2);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function CleanPageLayout({ type, title, description, color }: CleanPageLayoutProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<AnyResult[] | null>(null);
  const [stats, setStats] = useState<ProcessingStats | null>(null);
  const [missingCols, setMissingCols] = useState<string[]>([]);
  const [processedAt, setProcessedAt] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<AnyResult | null>(null);
  const [sessionHistory, setSessionHistory] = useState<SessionEntry[]>([]);
  const [isExporting, setIsExporting] = useState<'cleaned' | 'errors' | null>(null);
  const [activeTab, setActiveTab] = useState<'results' | 'rules'>('results');
  const { config: rulesConfig } = useRulesConfig();
  const { addEntry: addToHistory } = useHistory();

  const endpoint = type === 'size_range_us' ? '/api/clean/size-range-us' : '/api/clean/size-range';

  const handleProcess = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setResults(null);
    setStats(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const sectionConfig = type === 'size_range_us' ? rulesConfig.size_range_us : rulesConfig.size_range;
      formData.append('rules_config', JSON.stringify(sectionConfig));

      const res = await fetch(endpoint, { method: 'POST', body: formData });
      const json = await res.json();

      if (!json.success) {
        setError(json.error ?? 'Erreur lors du traitement');
        return;
      }

      const data = json.data;
      setResults(data.results);
      setStats(data.stats);
      setMissingCols(data.missing_columns ?? []);
      setProcessedAt(data.processed_at);

      // Add to session history (in-component) AND global persistent history
      const entry: SessionEntry = {
        id: generateId(),
        file_name: file.name,
        clean_type: type,
        processed_at: data.processed_at,
        stats: data.stats,
        missing_columns: data.missing_columns ?? [],
        ...(type === 'size_range_us'
          ? { results_us: data.results }
          : { results_range: data.results }),
      };
      setSessionHistory((prev) => [entry, ...prev].slice(0, 20));
      addToHistory({ ...entry, file_size: file.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur réseau');
    } finally {
      setIsProcessing(false);
    }
  }, [file, endpoint, type]);

  const handleExport = useCallback(
    async (exportType: 'cleaned' | 'errors') => {
      if (!file) return;
      setIsExporting(exportType);

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('export', exportType);
        const sectionCfg = type === 'size_range_us' ? rulesConfig.size_range_us : rulesConfig.size_range;
        formData.append('rules_config', JSON.stringify(sectionCfg));

        const res = await fetch(endpoint, { method: 'POST', body: formData });
        if (!res.ok) throw new Error('Erreur export');

        const blob = await res.blob();
        const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const prefix = type === 'size_range_us' ? 'size_range_us' : 'size_range';
        downloadBlob(blob, `${prefix}_${exportType}_${ts}.xlsx`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur export');
      } finally {
        setIsExporting(null);
      }
    },
    [file, endpoint, type]
  );

  const handleReDownload = useCallback(
    async (entry: SessionEntry, exportType: 'cleaned' | 'errors') => {
      try {
        if (exportType === 'cleaned') {
          await reDownloadCleaned(entry);
        } else {
          await reDownloadErrors(entry);
        }
      } catch {
        setError('Erreur lors du re-téléchargement');
      }
    },
    []
  );

  const colorClasses = {
    blue: {
      badge: 'bg-brand-50 text-brand-700 border-brand-200',
      icon: 'bg-brand-600',
    },
    purple: {
      badge: 'bg-purple-50 text-purple-700 border-purple-200',
      icon: 'bg-purple-600',
    },
  }[color];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page header */}
        <div className="mb-8">
          <div className={clsx('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border mb-3', colorClasses.badge)}>
            <div className={clsx('w-1.5 h-1.5 rounded-full', colorClasses.icon)} />
            {type === 'size_range_us' ? 'size_range_us' : 'size_range'}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{title}</h1>
          <p className="text-gray-500 text-sm">{description}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-1 space-y-5">
            {/* Upload card */}
            <div className="card p-5">
              <h2 className="font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
                <span className="w-5 h-5 bg-gray-900 text-white rounded-full text-xs flex items-center justify-center">1</span>
                Importer un fichier
              </h2>
              <FileUploadZone
                onFileSelect={setFile}
                selectedFile={file}
                onClear={() => { setFile(null); setResults(null); setStats(null); setError(null); }}
                disabled={isProcessing}
              />
              <a
                href={`/demo_${type}.csv`}
                download
                className="mt-3 flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-800 transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                Télécharger un fichier de démo
              </a>
            </div>

            {/* Action card */}
            {file && (
              <div className="card p-5">
                <h2 className="font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 bg-gray-900 text-white rounded-full text-xs flex items-center justify-center">2</span>
                  Lancer le clean
                </h2>
                <button
                  onClick={handleProcess}
                  disabled={isProcessing}
                  className="btn-primary w-full justify-center py-2.5"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Traitement en cours…
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Lancer le clean
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Missing columns warning */}
            {missingCols.length > 0 && (
              <div className="card p-4 border-amber-200 bg-amber-50">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-amber-800 mb-1">Colonnes manquantes</p>
                    <p className="text-xs text-amber-700 mb-2">
                      Ces colonnes attendues n'ont pas été trouvées dans le fichier :
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {missingCols.map((col) => (
                        <code key={col} className="text-xs bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-mono">
                          {col}
                        </code>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Export buttons */}
            {results && results.length > 0 && (
              <div className="card p-5">
                <h2 className="font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 bg-gray-900 text-white rounded-full text-xs flex items-center justify-center">3</span>
                  Exporter les résultats
                </h2>
                <div className="space-y-2">
                  <button
                    onClick={() => handleExport('cleaned')}
                    disabled={isExporting !== null}
                    className="btn-primary w-full justify-center"
                  >
                    {isExporting === 'cleaned' ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    Fichier nettoyé (.xlsx)
                  </button>
                  <button
                    onClick={() => handleExport('errors')}
                    disabled={isExporting !== null}
                    className="btn-secondary w-full justify-center"
                  >
                    {isExporting === 'errors' ? (
                      <div className="w-4 h-4 border-2 border-gray-400/30 border-t-gray-600 rounded-full animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    Rapport d'erreurs (.xlsx)
                  </button>
                </div>
              </div>
            )}

            {/* Rules panel (mobile: visible here, desktop: right column) */}
            <div className="lg:hidden">
              <RulesPanel type={type} />
            </div>
          </div>

          {/* Right / main column */}
          <div className="lg:col-span-2 space-y-5">
            {/* Error */}
            {error && (
              <div className="card p-4 border-red-200 bg-red-50 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-800">Erreur</p>
                  <p className="text-xs text-red-700 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            {/* Stats */}
            {stats && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <BarChart3 className="w-4 h-4 text-gray-400" />
                  <h2 className="font-semibold text-gray-900 text-sm">
                    Résultats du traitement
                    <span className="text-gray-400 font-normal ml-2 text-xs">
                      {new Date(processedAt).toLocaleString('fr-FR')}
                    </span>
                  </h2>
                </div>
                <StatsCards stats={stats} />
              </div>
            )}

            {/* Results table */}
            {results && results.length > 0 && (
              <div>
                {/* Tabs */}
                <div className="flex items-center gap-1 mb-3">
                  <button
                    onClick={() => setActiveTab('results')}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      activeTab === 'results' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
                    )}
                  >
                    Aperçu des lignes
                  </button>
                  <button
                    onClick={() => setActiveTab('rules')}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      activeTab === 'rules' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
                    )}
                  >
                    Règles appliquées
                  </button>
                </div>

                {activeTab === 'results' && (
                  <ResultsTable
                    results={results}
                    onRowClick={setSelectedRow}
                    type={type}
                  />
                )}
                {activeTab === 'rules' && <RulesPanel type={type} />}
              </div>
            )}

            {/* Empty state */}
            {!results && !isProcessing && (
              <div className="card p-12 flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                  <BarChart3 className="w-7 h-7 text-gray-300" />
                </div>
                <p className="text-sm font-medium text-gray-500 mb-1">Aucun traitement lancé</p>
                <p className="text-xs text-gray-400">
                  Importez un fichier CSV ou XLSX et lancez le clean pour voir les résultats.
                </p>
              </div>
            )}

            {/* Rule error summary */}
            {results && results.length > 0 && (
              <RuleErrorSummary results={results} />
            )}

            {/* Session history */}
            <SessionHistory
              entries={sessionHistory.filter((e) => e.clean_type === type)}
              onReDownload={handleReDownload}
              onClear={() => setSessionHistory((prev) => prev.filter((e) => e.clean_type !== type))}
            />

            {/* Rules panel (desktop only) */}
            {!results && (
              <div className="hidden lg:block">
                <RulesPanel type={type} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row detail modal */}
      <RowDetailModal result={selectedRow} onClose={() => setSelectedRow(null)} />
    </div>
  );
}
