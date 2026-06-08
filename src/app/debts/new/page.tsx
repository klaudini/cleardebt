import DebtForm from '@/components/debts/DebtForm'
import Link from 'next/link'

export default function NewDebtPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link href="/debts" className="text-sm text-slate-400 hover:text-slate-600 mb-2 inline-block">
          Volver a deudas
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Nueva deuda</h1>
        <p className="text-sm text-slate-500 mt-1">Registra una nueva deuda o gasto recurrente</p>
      </div>
      <DebtForm />
    </div>
  )
}
