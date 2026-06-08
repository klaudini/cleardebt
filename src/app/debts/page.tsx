'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Debt, DebtCategory } from '@/types'
import CategoryBadge from '@/components/ui/CategoryBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import { formatCLP, formatDueDay } from '@/lib/format'
import { ALL_CATEGORIES, CATEGORY_CONFIG } from '@/lib/categories'

export default function DebtsPage() {
  const [debts, setDebts] = useState<(Debt & { totalPaid: number })[]>([])
  const [filter, setFilter] = useState<DebtCategory | 'ALL'>('ALL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/debts')
      .then((r) => r.json())
      .then((data) => { setDebts(data); setLoading(false) })
  }, [])

  const filtered = filter === 'ALL' ? debts : debts.filter((d) => d.category === filter)
  const activeDebts = filtered.filter((d) => d.status === 'ACTIVE')
  const otherDebts = filtered.filter((d) => d.status !== 'ACTIVE')

  async function deleteDebt(id: number) {
    if (!confirm('Eliminar esta deuda y todos sus pagos?')) return
    await fetch(`/api/debts/${id}`, { method: 'DELETE' })
    setDebts((prev) => prev.filter((d) => d.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mis deudas</h1>
          <p className="text-sm text-slate-500 mt-1">{debts.filter(d => d.status === 'ACTIVE').length} deudas activas</p>
        </div>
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

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
            filter === 'ALL'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
          }`}
        >
          Todas
        </button>
        {ALL_CATEGORIES.map((cat) => {
          const cfg = CATEGORY_CONFIG[cat]
          return (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                filter === cat
                  ? `${cfg.bg} ${cfg.color} ${cfg.border}`
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
              }`}
            >
              {cfg.label}
            </button>
          )
        })}
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Cargando...</p>
      ) : (
        <div className="space-y-6">
          <DebtTable
            debts={activeDebts}
            title="Activas"
            onDelete={deleteDebt}
          />
          {otherDebts.length > 0 && (
            <DebtTable
              debts={otherDebts}
              title="Pausadas / Pagadas"
              onDelete={deleteDebt}
            />
          )}
        </div>
      )}
    </div>
  )
}

function DebtTable({
  debts,
  title,
  onDelete,
}: {
  debts: (Debt & { totalPaid: number })[]
  title: string
  onDelete: (id: number) => void
}) {
  if (debts.length === 0) return null

  return (
    <section>
      <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">{title}</h2>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Nombre</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Categoria</th>
              <th className="text-right px-4 py-3 font-medium text-slate-500">Cuota mensual</th>
              <th className="text-center px-4 py-3 font-medium text-slate-500">Vencimiento</th>
              <th className="text-center px-4 py-3 font-medium text-slate-500">Estado</th>
              <th className="text-right px-4 py-3 font-medium text-slate-500">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {debts.map((debt) => (
              <tr key={debt.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-800">{debt.name}</p>
                    <p className="text-xs text-slate-400">{debt.creditor}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <CategoryBadge category={debt.category} size="sm" />
                </td>
                <td className="px-4 py-3 text-right font-semibold text-slate-900">
                  {formatCLP(debt.monthlyAmount)}
                </td>
                <td className="px-4 py-3 text-center text-slate-500">
                  Dia {debt.dueDay}
                </td>
                <td className="px-4 py-3 text-center">
                  <StatusBadge status={debt.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/debts/${debt.id}`}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      Ver
                    </Link>
                    <Link
                      href={`/debts/${debt.id}/edit`}
                      className="text-xs text-slate-500 hover:text-slate-700 font-medium"
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() => onDelete(debt.id)}
                      className="text-xs text-rose-500 hover:text-rose-700 font-medium"
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
