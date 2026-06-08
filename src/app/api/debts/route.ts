import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

export async function GET() {
  try {
    const db = getDb()
    const debts = db.prepare(`
      SELECT d.*,
             COALESCE(SUM(p.amount), 0) as totalPaid
      FROM debts d
      LEFT JOIN payments p ON p.debtId = d.id
      GROUP BY d.id
      ORDER BY d.dueDay ASC
    `).all()
    return NextResponse.json(debts)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al obtener deudas' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const db = getDb()
    const body = await request.json()

    const {
      name, category, description, totalAmount, monthlyAmount,
      dueDay, isRecurring, creditor, startDate, endDate, status,
    } = body

    if (!name || !category || !monthlyAmount || !dueDay || !creditor) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 })
    }

    const result = db.prepare(`
      INSERT INTO debts (name, category, description, totalAmount, monthlyAmount, dueDay, isRecurring, creditor, startDate, endDate, status)
      VALUES (@name, @category, @description, @totalAmount, @monthlyAmount, @dueDay, @isRecurring, @creditor, @startDate, @endDate, @status)
    `).run({
      name,
      category,
      description: description ?? null,
      totalAmount: totalAmount ?? null,
      monthlyAmount,
      dueDay,
      isRecurring: isRecurring ? 1 : 0,
      creditor,
      startDate: startDate ?? null,
      endDate: endDate ?? null,
      status: status ?? 'ACTIVE',
    })

    const debt = db.prepare('SELECT * FROM debts WHERE id = ?').get(result.lastInsertRowid)
    return NextResponse.json(debt, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al crear deuda' }, { status: 500 })
  }
}
