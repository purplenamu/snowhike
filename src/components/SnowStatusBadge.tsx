import { SnowStatus } from '@/types/mountain';
import { Snowflake, CloudSnow, Sparkles, Sun } from 'lucide-react';

interface SnowStatusBadgeProps {
  status: SnowStatus;
}

const STATUS_STYLES: Record<
  SnowStatus,
  { bg: string; text: string; border: string; icon: React.ReactNode }
> = {
  '적설 확인': {
    bg: 'bg-sky-600',
    text: 'text-white',
    border: 'border-sky-600',
    icon: <Snowflake className="w-3.5 h-3.5" />,
  },
  '눈 예보': {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
    icon: <CloudSnow className="w-3.5 h-3.5" />,
  },
  '눈 남아 있을 가능성': {
    bg: 'bg-cyan-50',
    text: 'text-cyan-800',
    border: 'border-cyan-200',
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
  '눈 없음': {
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    border: 'border-slate-200',
    icon: <Sun className="w-3.5 h-3.5" />,
  },
};

export function SnowStatusBadge({ status }: SnowStatusBadgeProps) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}
    >
      {style.icon}
      {status}
    </span>
  );
}
