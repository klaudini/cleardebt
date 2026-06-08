interface Props {
  title: string
  value: string
  subtitle?: string
  variant?: 'default' | 'success' | 'warning' | 'danger'
}

const VARIANT_STYLES = {
  default: 'border-slate-200 bg-white',
  success: 'border-emerald-200 bg-emerald-50',
  warning: 'border-amber-200 bg-amber-50',
  danger: 'border-rose-200 bg-rose-50',
}

const VALUE_STYLES = {
  default: 'text-slate-900',
  success: 'text-emerald-700',
  warning: 'text-amber-700',
  danger: 'text-rose-700',
}

export default function StatCard({ title, value, subtitle, variant = 'default' }: Props) {
  return (
    <div className={`rounded-xl border p-5 ${VARIANT_STYLES[variant]}`}>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className={`mt-1 text-2xl font-bold ${VALUE_STYLES[variant]}`}>{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
    </div>
  )
}
