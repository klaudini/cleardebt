'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Debt } from '@/types'
import DebtForm from '@/components/debts/DebtForm'

export default function EditDebtPage() {
  const { id } = useParams<{ id: string }>()
  const [debt, setDebt] = useState<Debt | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/debts/${id}`)
      .then((r) => r.json())
      .then((data) => { setDebt(data); setLoading(false) })
  }, [id])

  if (loading) return <p className="text-sm text-slate-400 mt-8">Cargando...</p>

  if (!debt) {
    return (
      <div className="mt-8">
        <p className="text-sm text-slate-500">Deuda no encontrada.</p>
        <Link href="/debts" className="text-sm text-indigo-600 mt-2 inline-block">Volver</Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/debts/${debt.id}`} className="text-sm text-slate-400 hover:text-slate-600 mb-2 inline-block">
          Volver al detalle
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Editar deuda</h1>
        <p className="text-sm text-slate-500 mt-1">{debt.name}</p>
      </div>
      <DebtForm initialData={debt} debtId={debt.id} />
    </div>
  )
}
