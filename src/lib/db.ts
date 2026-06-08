import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const DB_DIR = path.join(process.cwd(), 'data')
const DB_PATH = path.join(DB_DIR, 'cleardebt.db')

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true })
}

let db: Database.Database

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    initializeSchema()
  }
  return db
}

function initializeSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS debts (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      category    TEXT NOT NULL CHECK(category IN ('FRIEND','BANK','UTILITY','RENT','OTHER')),
      description TEXT,
      totalAmount REAL,
      monthlyAmount REAL NOT NULL,
      dueDay      INTEGER NOT NULL CHECK(dueDay >= 1 AND dueDay <= 31),
      isRecurring INTEGER NOT NULL DEFAULT 0,
      creditor    TEXT NOT NULL,
      startDate   TEXT,
      endDate     TEXT,
      status      TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE','PAID','PAUSED')),
      createdAt   TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payments (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      debtId    INTEGER NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
      amount    REAL NOT NULL,
      paidAt    TEXT NOT NULL DEFAULT (date('now')),
      note      TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `)

  // Seed data — only if tables are empty
  const count = db.prepare('SELECT COUNT(*) as c FROM debts').get() as { c: number }
  if (count.c === 0) {
    seedData()
  }
}

function seedData() {
  const insertDebt = db.prepare(`
    INSERT INTO debts (name, category, description, totalAmount, monthlyAmount, dueDay, isRecurring, creditor, startDate, status)
    VALUES (@name, @category, @description, @totalAmount, @monthlyAmount, @dueDay, @isRecurring, @creditor, @startDate, @status)
  `)

  const insertPayment = db.prepare(`
    INSERT INTO payments (debtId, amount, paidAt, note)
    VALUES (@debtId, @amount, @paidAt, @note)
  `)

  const seed = db.transaction(() => {
    // Deuda a amigo
    const friend = insertDebt.run({
      name: 'Préstamo Carlos',
      category: 'FRIEND',
      description: 'Préstamo para reparación del auto',
      totalAmount: 350000,
      monthlyAmount: 50000,
      dueDay: 15,
      isRecurring: 0,
      creditor: 'Carlos Ramírez',
      startDate: '2024-01-15',
      status: 'ACTIVE',
    })
    insertPayment.run({ debtId: friend.lastInsertRowid, amount: 50000, paidAt: '2024-02-15', note: 'Primera cuota' })
    insertPayment.run({ debtId: friend.lastInsertRowid, amount: 50000, paidAt: '2024-03-15', note: 'Segunda cuota' })

    // Crédito bancario
    insertDebt.run({
      name: 'Crédito consumo BancoEstado',
      category: 'BANK',
      description: 'Crédito para compra de notebook',
      totalAmount: 1800000,
      monthlyAmount: 75000,
      dueDay: 5,
      isRecurring: 0,
      creditor: 'BancoEstado',
      startDate: '2023-09-05',
      status: 'ACTIVE',
    })

    // Arriendo
    insertDebt.run({
      name: 'Arriendo departamento',
      category: 'RENT',
      description: 'Arriendo mensual Ñuñoa',
      totalAmount: null,
      monthlyAmount: 450000,
      dueDay: 1,
      isRecurring: 1,
      creditor: 'Inmobiliaria Plaza',
      startDate: '2023-03-01',
      status: 'ACTIVE',
    })

    // Servicios
    insertDebt.run({
      name: 'Cuenta de luz',
      category: 'UTILITY',
      description: 'Enel Distribución',
      totalAmount: null,
      monthlyAmount: 28000,
      dueDay: 20,
      isRecurring: 1,
      creditor: 'Enel',
      startDate: '2023-03-01',
      status: 'ACTIVE',
    })

    insertDebt.run({
      name: 'Cuenta de agua',
      category: 'UTILITY',
      description: 'Aguas Andinas',
      totalAmount: null,
      monthlyAmount: 18000,
      dueDay: 25,
      isRecurring: 1,
      creditor: 'Aguas Andinas',
      startDate: '2023-03-01',
      status: 'ACTIVE',
    })
  })

  seed()
}

export default getDb
