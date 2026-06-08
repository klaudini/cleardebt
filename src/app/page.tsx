import { DashboardSummary } from '@/types'
import StatCard from '@/components/ui/StatCard'
import CategoryBadge from '@/components/ui/CategoryBadge'
import { formatCLP, formatDate, formatDueDay } from '@/lib/format'
import { CATEGORY_CONFIG } from '@/lib/categories'
import Link from 'next/link'

async function getDashboard(): Promise<DashboardSummary> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/dashboard`, { cache: 'no-store' })
  if (!res.ok) throw new Error('Error al cargar dashboard')
  return res.json()
}

export default async function DashboardPage() {
  const data = await getDashboard()
  const now = new Date()
  const monthName = now.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1 capitalize">{monthName}</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total a pagar"
          value={formatCLP(data.totalExpected)}
          subtitle="Este mes"
          variant="default"
        />
        <StatCard
          title="Total pagado"
          value={formatCLP(data.totalPaid)}
          subtitle="Este mes"
          variant="success"
        />
        <StatCard
          title="Saldo pendiente"
          value={formatCLP(data.totalPending)}
          subtitle="Por pagar"
          variant={data.totalPending > 0 ? 'danger' : 'success'}
        />
      </div>

      {/* By category */}
      {data.byCategory.length > 0 && (
        <section>
          <h2 className="text-base font-semibold text-slate-700 mb-3">Por categoria</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.byCategory.map((c) => {
              const cfg = CATEGORY_CONFIG[c.category]
              const pct = c.expected > 0 ? Math.min(100, Math.round((c.paid / c.expected) * 100)) : 0
              return (
                <div key={c.category} className={`rounded-xl border p-4 ${cfg.bg} ${cfg.border}`}>
                  <div className="flex items-center justify-between mb-2">
                    <CategoryBadge category={c.category} size="sm" />
                    <span className={`text-xs font-medium ${cfg.color}`}>{pct}% pagado</span>
                  </div>
                  <p className={`text-lg font-bold ${cfg.color}`}>{formatCLP(c.expected)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pagado: {formatCLP(c.paid)} / Pendiente: {formatCLP(Math.max(0, c.expected - c.paid))}
                  </p>
                  <div className="mt-2 h-1.5 rounded-full bg-white/60">
                    <div
                      className={`h-1.5 rounded-full ${cfg.dot}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming debts */}
        <section>
          <h2 className="text-base font-semibold text-slate-700 mb-3">Proximos vencimientos</h2>
          {data.upcomingDebts.length === 0 ? (
            <p className="text-sm text-slate-400 bg-white rounded-xl border border-slate-200 p-4">
              No hay vencimientos en los proximos 7 dias.
            </p>
          ) : (
            <div className="space-y-2">
              {data.upcomingDebts.map((d) => (
                <Link
                  key={d.id}
                  href={`/debts/${d.id}`}
                  className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-4 py-3 hover:border-indigo-300 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{d.name}</p>
                    <p className="text-xs text-slate-400">{formatDueDay(d.dueDay)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{formatCLP(d.monthlyAmount)}</p>
                    <p className={`text-xs font-medium ${d.daysToDue === 0 ? 'text-rose-600' : d.daysToDue <= 3 ? 'text-amber-600' : 'text-slate-400'}`}>
                      {d.daysToDue === 0 ? 'Vence hoy' : `En ${d.daysToDue} dias`}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent payments */}
        <section>
          <h2 className="text-base font-semibold text-slate-700 mb-3">Ultimos pagos</h2>
          {data.recentPayments.length === 0 ? (
            <p className="text-sm text-slate-400 bg-white rounded-xl border border-slate-200 p-4">
              No hay pagos registrados este mes.
            </p>
          ) : (
            <div className="space-y-2">
              {data.recentPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{p.debtName}</p>
                    <p className="text-xs text-slate-400">{formatDate(p.paidAt)}</p>
                  </div>
                  <p className="text-sm font-semibold text-emerald-600">{formatCLP(p.amount)}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="pt-2">
        <Link
          href="/debts/new"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nueva deuda
        </Link>
      </div>
    </div>
  )
}
