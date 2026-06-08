import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = getDb()
    const { id } = await params
    const result = db.prepare('DELETE FROM payments WHERE id = ?').run(id)
    if (result.changes === 0) {
      return NextResponse.json({ error: 'Pago no encontrado' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al eliminar pago' }, { status: 500 })
  }
}
