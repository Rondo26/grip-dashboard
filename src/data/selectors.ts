import type { AppState } from '../types'
import { monthKey } from '../format'

export function accountBalance(state: AppState, accountId: string): number {
  const acc = state.accounts.find((a) => a.id === accountId)
  const base = acc?.initialBalance ?? 0
  return (
    base +
    state.transactions.filter((t) => t.accountId === accountId).reduce((sum, t) => sum + t.amount, 0)
  )
}

export function totalBalance(state: AppState): number {
  return state.accounts.reduce((sum, a) => sum + accountBalance(state, a.id), 0)
}

export function monthTotals(state: AppState, month: string): { income: number; expenses: number } {
  let income = 0
  let expenses = 0
  for (const t of state.transactions) {
    if (monthKey(t.date) !== month) continue
    if (t.amount >= 0) income += t.amount
    else expenses += -t.amount
  }
  return { income, expenses }
}

export function spendingByCategory(state: AppState, month: string): Map<string, number> {
  const map = new Map<string, number>()
  for (const t of state.transactions) {
    if (t.amount >= 0 || monthKey(t.date) !== month) continue
    map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + -t.amount)
  }
  return map
}

export function incomeByCategory(state: AppState, month: string): Map<string, number> {
  const map = new Map<string, number>()
  for (const t of state.transactions) {
    if (t.amount < 0 || monthKey(t.date) !== month) continue
    map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount)
  }
  return map
}

function monthEndISO(month: string): string {
  const [y, m] = month.split('-').map(Number)
  const lastDay = new Date(y, m, 0).getDate()
  return `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
}

export function balanceTrend(
  state: AppState,
  months: string[],
  accountId?: string,
): { month: string; balance: number }[] {
  const base = state.accounts
    .filter((a) => !accountId || a.id === accountId)
    .reduce((sum, a) => sum + a.initialBalance, 0)
  const relevant = state.transactions.filter((t) => !accountId || t.accountId === accountId)
  return months.map((month) => {
    const end = monthEndISO(month)
    const balance =
      base + relevant.filter((t) => t.date <= end).reduce((sum, t) => sum + t.amount, 0)
    return { month, balance }
  })
}
