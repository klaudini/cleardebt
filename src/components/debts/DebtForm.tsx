'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Debt, DebtCategory, DebtStatus } from '@/types'
import { ALL_CATEGORIES, CATEGORY_CONFIG } from '@/lib/categories'

interface Props {
  initialData?: Partial<Debt>
  debtId?: number
}

const STATUS_OPTIONS: { value: DebtStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Activa' },
  { value: 'PAUSED', label: 'Pausada' },
  { value: 'PAID', label: 'Pagada' },
]

export default function DebtForm({ initialData, debtId }: Props) {
  const router = useRouter()
  const isEdit = !!debtId

  const [form, setForm] = useState({
    name: initialData?.name ?? '',
    category: (initialData?.category ?? 'OTHER') as DebtCategory,
    description: initialData?.description ?? '',
    totalAmount: initialData?.totalAmount?.toString() ?? '',
    monthlyAmount: initialData?.monthlyAmount?.toString() ?? '',
    dueDay: initialData?.dueDay?.toString() ?? '1',
    isRecurring: initialData?.isRecurring ?? false,
    creditor: initialData?.creditor ?? '',
    startDate: initialData?.startDate ?? '',
    endDate: initialData?.endDate ?? '',
    status: (initialData?.status ?? 'ACTIVE') as DebtStatus,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value, type } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      ...form,
      totalAmount: form.totalAmount ? parseFloat(form.totalAmount.replace(/\./g, '').replace(',', '.')) : null,
      monthlyAmount: parseFloat(form.monthlyAmount.replace(/\./g, '').replace(',', '.')),
      dueDay: parseInt(form.dueDay),
      isRecurring: form.isRecurring,
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      description: form.description || null,
    }

    const url = isEdit ? `/api/debts/${debtId}` : '/api/debts'
    const method = isEdit ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? 'Error al guardar')
      setSaving(false)
      return
    }

    const debt = await res.json()
    router.push(`/debts/${debt.id}`)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Name & Creditor */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Nombre de la deuda <span className="text-rose-500">*</span>
          </label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="Ej: Prestamo Carlos"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Acreedor / Empresa <span className="text-rose-500">*</span>
          </label>
          <input
            name="creditor"
            value={form.creditor}
            onChange={handleChange}
            required
            placeholder="Ej: BancoEstado"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Category & Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Categoria <span className="text-rose-500">*</span>
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{CATEGORY_CONFIG[cat].label}</option>
            ))}
          </select>
        </div>
        {isEdit && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Estado</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Descripcion</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={2}
          placeholder="Descripcion opcional..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>

      {/* Amounts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Cuota mensual (CLP) <span className="text-rose-500">*</span>
          </label>
          <input
            name="monthlyAmount"
            value={form.monthlyAmount}
            onChange={handleChange}
            required
            type="number"
            min="1"
            placeholder="75000"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Monto total adeudado (CLP)
            <span className="text-slate-400 text-xs ml-1">opcional</span>
          </label>
          <input
            name="totalAmount"
            value={form.totalAmount}
            onChange={handleChange}
            type="number"
            min="0"
            placeholder="Dejar vacio si es recurrente"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Due day & Recurring */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Dia de vencimiento <span className="text-rose-500">*</span>
          </label>
          <input
            name="dueDay"
            value={form.dueDay}
            onChange={handleChange}
            required
            type="number"
            min="1"
            max="31"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center pt-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="isRecurring"
              checked={form.isRecurring}
              onChange={handleChange}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-medium text-slate-700">Es gasto recurrente</span>
          </label>
        </div>
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Fecha de inicio</label>
          <input
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            type="date"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Fecha de termino</label>
          <input
            name="endDate"
            value={form.endDate}
            onChange={handleChange}
            type="date"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors"
        >
          {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear deuda'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="bg-white border border-slate-300 hover:border-slate-400 text-slate-700 text-sm font-medium px-5 py-2 rounded-lg transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
