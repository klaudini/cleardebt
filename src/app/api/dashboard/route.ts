import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { Debt, Payment, DebtCategory } from '@/types'

export async function GET() {
  try {
    const db = getDb()
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const monthStart = `${year}-${month}-01`
    const monthEnd = `${year}-${month}-31`

    // Active debts
    const activeDebts = db.prepare(
      "SELECT * FROM debts WHERE status = 'ACTIVE'"
    ).all() as Debt[]

    // Payments this month
    const monthPayments = db.prepare(`
      SELECT p.*, d.name as debtName, d.category
      FROM payments p
      JOIN debts d ON d.id = p.debtId
      WHERE p.paidAt >= ? AND p.paidAt <= ?
      ORDER BY p.paidAt DESC
    `).all(monthStart, monthEnd) as (Payment & { debtName: string; category: DebtCategory })[]

    const totalExpected = activeDebts.reduce((sum, d) => sum + d.monthlyAmount, 0)
    const totalPaid = monthPayments.reduce((sum, p) => sum + p.amount, 0)
    const totalPending = Math.max(0, totalExpected - totalPaid)

    // By category
    const categories: DebtCategory[] = ['FRIEND', 'BANK', 'UTILITY', 'RENT', 'OTHER']
    const byCategory = categories.map((category) => {
      const categoryDebts = activeDebts.filter((d) => d.category === category)
      const expected = categoryDebts.reduce((sum, d) => sum + d.monthlyAmount, 0)
      const paid = monthPayments
        .filter((p) => p.category === category)
        .reduce((sum, p) => sum + p.amount, 0)
      return { category, expected, paid }
    }).filter((c) => c.expected > 0)

    // Upcoming debts (next 7 days)
    const today = now.getDate()
    const upcomingDebts = activeDebts
      .map((d) => {
        let daysToDue = d.dueDay - today
        if (daysToDue < 0) {
          // Next month
          const daysInMonth = new Date(year, now.getMonth() + 1, 0).getDate()
          daysToDue = daysInMonth - today + d.dueDay
        }
        return { ...d, daysToDue }
      })
      .filter((d) => d.daysToDue >= 0 && d.daysToDue <= 7)
      .sort((a, b) => a.daysToDue - b.daysToDue)

    // Recent payments (last 5)
    const recentPayments = monthPayments.slice(0, 5)

    return NextResponse.json({
      totalExpected,
      totalPaid,
      totalPending,
      byCategory,
      upcomingDebts,
      recentPayments,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al obtener dashboard' }, { status: 500 })
  }
}
