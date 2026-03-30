'use client';

import { ShoeBounds, ShoeSegmentBounds } from '@/types/rules';

type GenderKey = 'male' | 'female' | 'mixed';
type SegmentKey = 'baby' | 'junior' | 'adult';

interface ShoeBoundsEditorProps {
  bounds: Record<GenderKey, ShoeSegmentBounds>;
  onChange: (bounds: Record<GenderKey, ShoeSegmentBounds>) => void;
}

const GENDERS: GenderKey[] = ['male', 'female', 'mixed'];
const SEGMENTS: SegmentKey[] = ['baby', 'junior', 'adult'];
const GENDER_LABELS: Record<GenderKey, string> = { male: 'Homme', female: 'Femme', mixed: 'Mixte' };
const SEGMENT_LABELS: Record<SegmentKey, string> = { baby: 'Baby', junior: 'Junior', adult: 'Adulte' };

function BoundsInput({
  bounds,
  onChange,
}: {
  bounds: ShoeBounds;
  onChange: (b: ShoeBounds) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <input
        type="number"
        step="0.5"
        value={bounds.min}
        onChange={(e) => onChange({ ...bounds, min: parseFloat(e.target.value) || 0 })}
        className="w-16 input-field py-1 text-xs text-center"
        title="Minimum"
      />
      <span className="text-gray-400 text-xs">–</span>
      <input
        type="number"
        step="0.5"
        value={bounds.max ?? ''}
        placeholder="∞"
        onChange={(e) =>
          onChange({ ...bounds, max: e.target.value === '' ? null : parseFloat(e.target.value) })
        }
        className="w-16 input-field py-1 text-xs text-center"
        title="Maximum (vide = pas de limite)"
      />
    </div>
  );
}

export default function ShoeBoundsEditor({ bounds, onChange }: ShoeBoundsEditorProps) {
  const update = (gender: GenderKey, segment: SegmentKey, b: ShoeBounds) => {
    onChange({
      ...bounds,
      [gender]: { ...bounds[gender], [segment]: b },
    });
  };

  return (
    <div>
      <p className="text-xs font-semibold text-gray-700 mb-1">Bornes des pointures</p>
      <p className="text-xs text-gray-400 mb-3">
        Min et Max inclus. Laisser Max vide = pas de limite supérieure.
      </p>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="min-w-full text-xs">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-3 py-2 text-left font-semibold text-gray-500">Genre</th>
              {SEGMENTS.map((seg) => (
                <th key={seg} className="px-3 py-2 text-center font-semibold text-gray-500">
                  {SEGMENT_LABELS[seg]}
                  <span className="text-gray-400 font-normal ml-1">(min – max)</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {GENDERS.map((gender) => (
              <tr key={gender}>
                <td className="px-3 py-2 font-semibold text-gray-700">{GENDER_LABELS[gender]}</td>
                {SEGMENTS.map((segment) => (
                  <td key={segment} className="px-3 py-2">
                    <BoundsInput
                      bounds={bounds[gender][segment]}
                      onChange={(b) => update(gender, segment, b)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
