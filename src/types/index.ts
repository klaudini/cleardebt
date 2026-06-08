export type DebtCategory = 'FRIEND' | 'BANK' | 'UTILITY' | 'RENT' | 'OTHER'
export type DebtStatus = 'ACTIVE' | 'PAID' | 'PAUSED'

export interface Debt {
  id: number
  name: string
  category: DebtCategory
  description: string | null
  totalAmount: number | null
  monthlyAmount: number
  dueDay: number
  isRecurring: boolean
  creditor: string
  startDate: string | null
  endDate: string | null
  status: DebtStatus
  createdAt: string
  updatedAt: string
}

export interface Payment {
  id: number
  debtId: number
  amount: number
  paidAt: string
  note: string | null
  createdAt: string
}

export interface DebtWithPayments extends Debt {
  payments: Payment[]
  totalPaid: number
  remaining: number | null
}

export interface DashboardSummary {
  totalExpected: number
  totalPaid: number
  totalPending: number
  byCategory: {
    category: DebtCategory
    expected: number
    paid: number
  }[]
  upcomingDebts: (Debt & { daysToDue: number })[]
  recentPayments: (Payment & { debtName: string })[]
}
