'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface KeywordListEditorProps {
  label: string;
  description?: string;
  keywords: string[];
  onChange: (keywords: string[]) => void;
}

export default function KeywordListEditor({
  label,
  description,
  keywords,
  onChange,
}: KeywordListEditorProps) {
  const [input, setInput] = useState('');

  const add = () => {
    const trimmed = input.trim().toLowerCase();
    if (!trimmed || keywords.includes(trimmed)) { setInput(''); return; }
    onChange([...keywords, trimmed]);
    setInput('');
  };

  const remove = (kw: string) => onChange(keywords.filter((k) => k !== kw));

  return (
    <div>
      <div className="mb-2">
        <label className="text-xs font-semibold text-gray-700">{label}</label>
        {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
      </div>
      <div className="flex flex-wrap gap-1.5 mb-2 min-h-[32px]">
        {keywords.map((kw) => (
          <span
            key={kw}
            className="inline-flex items-center gap-1 px-2 py-0.5 bg-brand-50 text-brand-700
                       border border-brand-200 rounded-full text-xs font-medium"
          >
            {kw}
            <button onClick={() => remove(kw)} className="hover:text-red-500 transition-colors">
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        {keywords.length === 0 && (
          <span className="text-xs text-gray-300 italic">Aucun mot-clé</span>
        )}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Ajouter un mot-clé…"
          className="input-field py-1 text-xs flex-1"
        />
        <button onClick={add} className="btn-primary py-1 px-3">
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
