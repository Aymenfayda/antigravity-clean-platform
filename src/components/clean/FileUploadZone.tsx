'use client';

import { useCallback, useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import clsx from 'clsx';

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
  accept?: string;
  disabled?: boolean;
}

export default function FileUploadZone({
  onFileSelect,
  selectedFile,
  onClear,
  accept = '.csv,.xlsx,.xls',
  disabled = false,
}: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (disabled) return;
      const files = Array.from(e.dataTransfer.files);
      const file = files.find((f) =>
        ['.csv', '.xlsx', '.xls'].some((ext) => f.name.toLowerCase().endsWith(ext))
      );
      if (file) onFileSelect(file);
    },
    [disabled, onFileSelect]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFileSelect(file);
      e.target.value = '';
    },
    [onFileSelect]
  );

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (selectedFile) {
    return (
      <div className="flex items-center gap-3 p-4 bg-brand-50 border-2 border-brand-200 rounded-xl">
        <div className="w-10 h-10 bg-brand-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <FileText className="w-5 h-5 text-brand-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{selectedFile.name}</p>
          <p className="text-xs text-gray-500">{formatSize(selectedFile.size)}</p>
        </div>
        {!disabled && (
          <button
            onClick={onClear}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <label
      className={clsx(
        'flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all',
        isDragging
          ? 'border-brand-500 bg-brand-50 drop-zone-active'
          : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-gray-400',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="sr-only"
        disabled={disabled}
      />
      <div
        className={clsx(
          'w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors',
          isDragging ? 'bg-brand-100' : 'bg-gray-200'
        )}
      >
        <Upload className={clsx('w-6 h-6', isDragging ? 'text-brand-600' : 'text-gray-500')} />
      </div>
      <p className="text-sm font-semibold text-gray-700 mb-1">
        {isDragging ? 'Déposez le fichier ici' : 'Glissez-déposez votre fichier'}
      </p>
      <p className="text-xs text-gray-500 mb-3">ou cliquez pour sélectionner</p>
      <div className="flex items-center gap-2">
        <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-xs rounded font-mono">CSV</span>
        <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-xs rounded font-mono">XLSX</span>
        <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-xs rounded font-mono">XLS</span>
      </div>
    </label>
  );
}
