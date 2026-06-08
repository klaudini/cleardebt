'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { DebtWithPayments, Payment } from '@/types'
import CategoryBadge from '@/components/ui/CategoryBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import { formatCLP, formatDate, formatDueDay } from '@/lib/format'

export default function DebtDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [debt, setDebt] = useState<DebtWithPayments | null>(null)
  const [loading, setLoading] = useState(true)

  // Payment form
  const [amount, setAmount] = useState('')
  const [paidAt, setPaidAt] = useState(new Date().toISOString().split('T')[0])
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [payError, setPayError] = useState('')

  useEffect(() => {
    fetch(`/api/debts/${id}`)
      .then((r) => r.json())
      .then((data) => { setDebt(data); setLoading(false) })
  }, [id])

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setPayError('')

    const res = await fetch(`/api/debts/${id}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: parseFloat(amount), paidAt, note: note || null }),
    })

    if (!res.ok) {
      const data = await res.json()
      setPayError(data.error ?? 'Error al registrar pago')
      setSaving(false)
      return
    }

    const newPayment = await res.json()
    setDebt((prev) => {
      if (!prev) return prev
      const payments = [newPayment, ...prev.payments]
      const totalPaid = payments.reduce((s, p) => s + p.amount, 0)
      return {
        ...prev,
        payments,
        totalPaid,
        remaining: prev.totalAmount ? prev.totalAmount - totalPaid : null,
      }
    })
    setAmount('')
    setNote('')
    setSaving(false)
  }

  async function deletePayment(paymentId: number) {
    if (!confirm('Eliminar este pago?')) return
    await fetch(`/api/payments/${paymentId}`, { method: 'DELETE' })
    setDebt((prev) => {
      if (!prev) return prev
      const payments = prev.payments.filter((p) => p.id !== paymentId)
      const totalPaid = payments.reduce((s, p) => s + p.amount, 0)
      return {
        ...prev,
        payments,
        totalPaid,
        remaining: prev.totalAmount ? prev.totalAmount - totalPaid : null,
      }
    })
  }

  if (loading) {
    return <p className="text-sm text-slate-400 mt-8">Cargando...</p>
  }

  if (!debt) {
    return (
      <div className="mt-8">
        <p className="text-sm text-slate-500">Deuda no encontrada.</p>
        <Link href="/debts" className="text-sm text-indigo-600 mt-2 inline-block">Volver</Link>
      </div>
    )
  }

  const progressPct = debt.totalAmount
    ? Math.min(100, Math.round((debt.totalPaid / debt.totalAmount) * 100))
    : null

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link href="/debts" className="text-sm text-slate-400 hover:text-slate-600 mb-2 inline-block">
          Volver a deudas
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{debt.name}</h1>
            <p className="text-sm text-slate-500 mt-1">{debt.creditor}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge status={debt.status} />
            <Link
              href={`/debts/${debt.id}/edit`}
              className="text-sm text-slate-500 hover:text-slate-700 border border-slate-200 rounded-lg px-3 py-1.5 transition-colors"
            >
              Editar
            </Link>
          </div>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-400 font-medium">Categoria</p>
          <div className="mt-1.5">
            <CategoryBadge category={debt.category} size="sm" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-400 font-medium">Cuota mensual</p>
          <p className="mt-1 text-lg font-bold text-slate-900">{formatCLP(debt.monthlyAmount)}</p>
          <p className="text-xs text-slate-400">{formatDueDay(debt.dueDay)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-400 font-medium">Total pagado</p>
          <p className="mt-1 text-lg font-bold text-emerald-600">{formatCLP(debt.totalPaid)}</p>
        </div>
        {debt.totalAmount && (
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400 font-medium">Monto total</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{formatCLP(debt.totalAmount)}</p>
            <p className="text-xs text-slate-400">
              Restante: {formatCLP(Math.max(0, debt.totalAmount - debt.totalPaid))}
            </p>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {progressPct !== null && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-slate-700">Progreso de pago</p>
            <p className="text-sm font-bold text-slate-900">{progressPct}%</p>
          </div>
          <div className="h-3 rounded-full bg-slate-100">
            <div
              className={`h-3 rounded-full transition-all ${progressPct >= 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-xs text-slate-400">
            <span>{formatCLP(debt.totalPaid)} pagado</span>
            <span>{formatCLP(debt.totalAmount!)} total</span>
          </div>
        </div>
      )}

      {debt.description && (
        <div className="bg-white rounded-xl border border-slate-200 px-5 py-4">
          <p className="text-xs text-slate-400 font-medium mb-1">Descripcion</p>
          <p className="text-sm text-slate-700">{debt.description}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Register payment */}
        <section className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Registrar abono</h2>
          <form onSubmit={handlePayment} className="space-y-4">
            {payError && (
              <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {payError}
              </p>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Monto (CLP) <span className="text-rose-500">*</span>
              </label>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                type="number"
                min="1"
                placeholder="50000"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha del pago</label>
              <input
                value={paidAt}
                onChange={(e) => setPaidAt(e.target.value)}
                type="date"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nota opcional</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej: Cuota de marzo"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              {saving ? 'Guardando...' : 'Registrar pago'}
            </button>
          </form>
        </section>

        {/* Payment history */}
        <section>
          <h2 className="text-base font-semibold text-slate-800 mb-3">Historial de pagos</h2>
          {debt.payments.length === 0 ? (
            <p className="text-sm text-slate-400 bg-white rounded-xl border border-slate-200 p-5">
              No hay pagos registrados aun.
            </p>
          ) : (
            <div className="space-y-2">
              {debt.payments.map((p: Payment) => (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-emerald-600">{formatCLP(p.amount)}</p>
                    <p className="text-xs text-slate-400">{formatDate(p.paidAt)}</p>
                    {p.note && <p className="text-xs text-slate-500 mt-0.5">{p.note}</p>}
                  </div>
                  <button
                    onClick={() => deletePayment(p.id)}
                    className="text-xs text-rose-400 hover:text-rose-600 transition-colors"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
