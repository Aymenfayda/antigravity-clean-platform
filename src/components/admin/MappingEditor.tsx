'use client';

import { useState } from 'react';
import { Plus, X, ArrowRight } from 'lucide-react';

interface MappingEditorProps {
  label: string;
  description?: string;
  mapping: Record<string, string>;
  onChange: (mapping: Record<string, string>) => void;
}

export default function MappingEditor({ label, description, mapping, onChange }: MappingEditorProps) {
  const [fromInput, setFromInput] = useState('');
  const [toInput, setToInput] = useState('');

  const add = () => {
    const from = fromInput.trim().toUpperCase();
    const to = toInput.trim().toUpperCase();
    if (!from || !to) return;
    onChange({ ...mapping, [from]: to });
    setFromInput('');
    setToInput('');
  };

  const remove = (key: string) => {
    const next = { ...mapping };
    delete next[key];
    onChange(next);
  };

  const entries = Object.entries(mapping);

  return (
    <div>
      <div className="mb-2">
        <label className="text-xs font-semibold text-gray-700">{label}</label>
        {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
      </div>

      <div className="space-y-1 mb-3">
        {entries.length === 0 && (
          <p className="text-xs text-gray-300 italic">Aucun mapping défini</p>
        )}
        {entries.map(([from, to]) => (
          <div
            key={from}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-100"
          >
            <code className="text-xs font-mono text-error-700 bg-red-50 px-1.5 py-0.5 rounded">
              {from}
            </code>
            <ArrowRight className="w-3 h-3 text-gray-400 flex-shrink-0" />
            <code className="text-xs font-mono text-success-700 bg-green-50 px-1.5 py-0.5 rounded">
              {to}
            </code>
            <button
              onClick={() => remove(from)}
              className="ml-auto text-gray-300 hover:text-red-500 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2 items-center">
        <input
          type="text"
          value={fromInput}
          onChange={(e) => setFromInput(e.target.value)}
          placeholder="Avant (ex: XXL)"
          className="input-field py-1 text-xs flex-1"
        />
        <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          value={toInput}
          onChange={(e) => setToInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Après (ex: 2XL)"
          className="input-field py-1 text-xs flex-1"
        />
        <button onClick={add} className="btn-primary py-1 px-3 flex-shrink-0">
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
