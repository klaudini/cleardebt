import { DebtStatus } from '@/types'

const STATUS_CONFIG: Record<DebtStatus, { label: string; className: string }> = {
  ACTIVE: { label: 'Activa', className: 'bg-green-50 text-green-700 border-green-200' },
  PAID: { label: 'Pagada', className: 'bg-slate-50 text-slate-500 border-slate-200' },
  PAUSED: { label: 'Pausada', className: 'bg-orange-50 text-orange-700 border-orange-200' },
}

export default function StatusBadge({ status }: { status: DebtStatus }) {
  const cfg = STATUS_CONFIG[status]
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.className}`}>
      {cfg.label}
    </span>
  )
}
