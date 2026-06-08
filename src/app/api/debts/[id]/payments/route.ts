import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = getDb()
    const { id } = await params
    const payments = db
      .prepare('SELECT * FROM payments WHERE debtId = ? ORDER BY paidAt DESC')
      .all(id)
    return NextResponse.json(payments)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al obtener pagos' }, { status: 500 })
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = getDb()
    const { id } = await params
    const body = await request.json()

    const debt = db.prepare('SELECT id FROM debts WHERE id = ?').get(id)
    if (!debt) return NextResponse.json({ error: 'Deuda no encontrada' }, { status: 404 })

    const { amount, paidAt, note } = body
    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'El monto debe ser mayor a 0' }, { status: 400 })
    }

    const result = db.prepare(`
      INSERT INTO payments (debtId, amount, paidAt, note)
      VALUES (@debtId, @amount, @paidAt, @note)
    `).run({
      debtId: id,
      amount,
      paidAt: paidAt ?? new Date().toISOString().split('T')[0],
      note: note ?? null,
    })

    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(result.lastInsertRowid)
    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al registrar pago' }, { status: 500 })
  }
}
