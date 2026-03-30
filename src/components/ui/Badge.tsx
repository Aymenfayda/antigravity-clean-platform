import clsx from 'clsx';
import { CleanStatus } from '@/types';

interface BadgeProps {
  status: CleanStatus;
  className?: string;
}

const STATUS_LABELS: Record<CleanStatus, string> = {
  valid:    'Valide',
  corrected:'Corrigé',
  invalid:  'Invalide',
  accepted: 'Accepté',
};

const STATUS_CLASSES: Record<CleanStatus, string> = {
  valid:    'badge-valid',
  corrected:'badge-corrected',
  invalid:  'badge-invalid',
  accepted: 'badge-accepted',
};

const STATUS_DOTS: Record<CleanStatus, string> = {
  valid:    'bg-green-500',
  corrected:'bg-amber-500',
  invalid:  'bg-red-500',
  accepted: 'bg-indigo-500',
};

export default function StatusBadge({ status, className }: BadgeProps) {
  return (
    <span className={clsx(STATUS_CLASSES[status], className)}>
      <span className={clsx('w-1.5 h-1.5 rounded-full mr-1.5 inline-block', STATUS_DOTS[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
}

interface GenericBadgeProps {
  children: React.ReactNode;
  variant?: 'gray' | 'blue' | 'purple';
  className?: string;
}

export function Badge({ children, variant = 'gray', className }: GenericBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
        {
          'bg-gray-100 text-gray-600':   variant === 'gray',
          'bg-brand-50 text-brand-700':  variant === 'blue',
          'bg-purple-50 text-purple-700':variant === 'purple',
        },
        className
      )}
    >
      {children}
    </span>
  );
}
