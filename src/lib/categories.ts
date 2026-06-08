import { DebtCategory } from '@/types'

export const CATEGORY_CONFIG: Record<
  DebtCategory,
  { label: string; color: string; bg: string; border: string; dot: string }
> = {
  FRIEND: {
    label: 'Amigos',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  BANK: {
    label: 'Banco',
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  UTILITY: {
    label: 'Servicios',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  RENT: {
    label: 'Arriendo',
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
  },
  OTHER: {
    label: 'Otros',
    color: 'text-slate-700',
    bg: 'bg-slate-50',
    border: 'border-slate-200',
    dot: 'bg-slate-500',
  },
}

export const ALL_CATEGORIES: DebtCategory[] = ['FRIEND', 'BANK', 'UTILITY', 'RENT', 'OTHER']
