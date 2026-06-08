import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = getDb()
    const { id } = await params
    const debt = db.prepare('SELECT * FROM debts WHERE id = ?').get(id)
    if (!debt) return NextResponse.json({ error: 'Deuda no encontrada' }, { status: 404 })

    const payments = db.prepare('SELECT * FROM payments WHERE debtId = ? ORDER BY paidAt DESC').all(id)
    const totalPaid = (payments as { amount: number }[]).reduce((sum, p) => sum + p.amount, 0)

    return NextResponse.json({ ...debt as object, payments, totalPaid })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al obtener deuda' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = getDb()
    const { id } = await params
    const body = await request.json()

    const existing = db.prepare('SELECT id FROM debts WHERE id = ?').get(id)
    if (!existing) return NextResponse.json({ error: 'Deuda no encontrada' }, { status: 404 })

    const {
      name, category, description, totalAmount, monthlyAmount,
      dueDay, isRecurring, creditor, startDate, endDate, status,
    } = body

    db.prepare(`
      UPDATE debts SET
        name = @name, category = @category, description = @description,
        totalAmount = @totalAmount, monthlyAmount = @monthlyAmount,
        dueDay = @dueDay, isRecurring = @isRecurring, creditor = @creditor,
        startDate = @startDate, endDate = @endDate, status = @status,
        updatedAt = datetime('now')
      WHERE id = @id
    `).run({
      id,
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
      status,
    })

    const updated = db.prepare('SELECT * FROM debts WHERE id = ?').get(id)
    return NextResponse.json(updated)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al actualizar deuda' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = getDb()
    const { id } = await params
    const result = db.prepare('DELETE FROM debts WHERE id = ?').run(id)
    if (result.changes === 0) {
      return NextResponse.json({ error: 'Deuda no encontrada' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al eliminar deuda' }, { status: 500 })
  }
}
