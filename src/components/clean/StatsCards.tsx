import { ProcessingStats } from '@/types';
import { CheckCircle, AlertTriangle, XCircle, Hash } from 'lucide-react';
import clsx from 'clsx';

interface StatsCardsProps {
  stats: ProcessingStats;
  compact?: boolean;
}

export default function StatsCards({ stats, compact = false }: StatsCardsProps) {
  const cards = [
    {
      label: 'Total',
      value: stats.total,
      icon: Hash,
      color: 'text-gray-600',
      bg: 'bg-gray-100',
      border: 'border-gray-200',
    },
    {
      label: 'Valides',
      value: stats.valid,
      icon: CheckCircle,
      color: 'text-success-700',
      bg: 'bg-success-50',
      border: 'border-green-200',
      pct: stats.total ? Math.round((stats.valid / stats.total) * 100) : 0,
    },
    {
      label: 'Corrigés',
      value: stats.corrected,
      icon: AlertTriangle,
      color: 'text-warning-700',
      bg: 'bg-warning-50',
      border: 'border-amber-200',
      pct: stats.total ? Math.round((stats.corrected / stats.total) * 100) : 0,
    },
    {
      label: 'Invalides',
      value: stats.invalid,
      icon: XCircle,
      color: 'text-error-700',
      bg: 'bg-error-50',
      border: 'border-red-200',
      pct: stats.total ? Math.round((stats.invalid / stats.total) * 100) : 0,
    },
  ];

  return (
    <div className={clsx('grid gap-3', compact ? 'grid-cols-4' : 'grid-cols-2 sm:grid-cols-4')}>
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={clsx('card p-4 border', card.border)}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={clsx('w-7 h-7 rounded-lg flex items-center justify-center', card.bg)}>
                <Icon className={clsx('w-4 h-4', card.color)} />
              </div>
              <span className={clsx('text-xs font-semibold', card.color)}>{card.label}</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-gray-900">{card.value.toLocaleString()}</span>
              {'pct' in card && card.pct !== undefined && (
                <span className={clsx('text-xs font-medium mb-0.5', card.color)}>
                  {card.pct}%
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
