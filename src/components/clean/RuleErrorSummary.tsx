import { SizeRangeResult, SizeRangeUsResult, RuleErrorCount } from '@/types';
import { AlertTriangle } from 'lucide-react';

type AnyResult = SizeRangeUsResult | SizeRangeResult;
function isUsResult(r: AnyResult): r is SizeRangeUsResult {
  return 'detected_category' in r;
}

function computeRuleErrorCounts(results: AnyResult[]): RuleErrorCount[] {
  const map = new Map<string, RuleErrorCount>();

  for (const result of results) {
    if (isUsResult(result)) {
      // For US: count by corrected_by_rule or reason
      if (result.status === 'invalid') {
        const key = 'INVALID_FORMAT';
        const entry = map.get(key) ?? { rule_id: 'INVALID_FORMAT', rule_name: 'Format invalide', count: 0 };
        map.set(key, { ...entry, count: entry.count + 1 });
      }
      if (result.status === 'corrected' && result.corrected_by_rule) {
        for (const rule of result.corrected_by_rule.split(', ')) {
          if (!rule) continue;
          const entry = map.get(rule) ?? { rule_id: rule, rule_name: rule.replace(/_/g, ' '), count: 0 };
          map.set(rule, { ...entry, count: entry.count + 1 });
        }
      }
    } else {
      for (const err of result.errors) {
        const entry = map.get(err.rule_id) ?? { rule_id: err.rule_id, rule_name: err.rule_name, count: 0 };
        map.set(err.rule_id, { ...entry, count: entry.count + 1 });
      }
      if (result.status === 'corrected') {
        for (const note of result.correction_notes) {
          const key = note.split(':')[0].trim();
          const entry = map.get(key) ?? { rule_id: key, rule_name: key, count: 0 };
          map.set(key, { ...entry, count: entry.count + 1 });
        }
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

interface RuleErrorSummaryProps {
  results: AnyResult[];
}

export default function RuleErrorSummary({ results }: RuleErrorSummaryProps) {
  const counts = computeRuleErrorCounts(results);
  if (counts.length === 0) return null;

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-4 h-4 text-amber-500" />
        <h3 className="font-semibold text-gray-900 text-sm">Anomalies par règle</h3>
      </div>
      <div className="space-y-2">
        {counts.map((item) => {
          const pct = Math.round((item.count / results.length) * 100);
          return (
            <div key={item.rule_id}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-700 font-medium truncate max-w-[200px]" title={item.rule_name}>
                  {item.rule_name}
                </span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs text-gray-400">{pct}%</span>
                  <span className="text-xs font-semibold text-gray-700 min-w-[24px] text-right">
                    {item.count}
                  </span>
                </div>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(pct, 2)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
