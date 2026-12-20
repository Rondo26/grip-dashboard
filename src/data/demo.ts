import type { AppState, Transaction } from '../types'

function mulberry32(seed: number): () => number {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function demoState(): AppState {
  const rand = mulberry32(20240517)
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)]
  const between = (min: number, max: number) => min + rand() * (max - min)
  const round2 = (n: number) => Math.round(n * 100) / 100

  const accounts: AppState['accounts'] = [
    { id: 'acc-betaal', name: 'Betaalrekening', type: 'betaal', color: '#0d9488', initialBalance: 1850 },
    { id: 'acc-spaar', name: 'Spaarrekening', type: 'spaar', color: '#6366f1', initialBalance: 6200 },
    { id: 'acc-buffer', name: 'Buffer', type: 'buffer', color: '#f59e0b', initialBalance: 1500 },
  ]

  const categories: AppState['categories'] = [
    { id: 'cat-wonen', name: 'Wonen', color: '#0d9488', kind: 'expense' },
    { id: 'cat-boodschappen', name: 'Boodschappen', color: '#84cc16', kind: 'expense' },
    { id: 'cat-energie', name: 'Energie & water', color: '#f59e0b', kind: 'expense' },
    { id: 'cat-vervoer', name: 'Vervoer', color: '#3b82f6', kind: 'expense' },
    { id: 'cat-restaurants', name: 'Restaurants & uitjes', color: '#ec4899', kind: 'expense' },
    { id: 'cat-abonnementen', name: 'Abonnementen', color: '#8b5cf6', kind: 'expense' },
    { id: 'cat-sport', name: 'Sport & gezondheid', color: '#14b8a6', kind: 'expense' },
    { id: 'cat-kleding', name: 'Kleding', color: '#f97316', kind: 'expense' },
    { id: 'cat-overig', name: 'Overig', color: '#64748b', kind: 'expense' },
    { id: 'cat-salaris', name: 'Salaris', color: '#15803d', kind: 'income' },
    { id: 'cat-freelance', name: 'Freelance', color: '#65a30d', kind: 'income' },
  ]

  const budgets: AppState['budgets'] = [
    { categoryId: 'cat-wonen', amount: 1150 },
    { categoryId: 'cat-boodschappen', amount: 400 },
    { categoryId: 'cat-energie', amount: 220 },
    { categoryId: 'cat-vervoer', amount: 160 },
    { categoryId: 'cat-restaurants', amount: 180 },
    { categoryId: 'cat-abonnementen', amount: 45 },
    { categoryId: 'cat-sport', amount: 50 },
    { categoryId: 'cat-kleding', amount: 120 },
  ]

  const goals: AppState['goals'] = [
    { id: 'goal-noodfonds', name: 'Noodfonds', target: 10000, current: 6200, deadline: '2026-12-31', color: '#0d9488' },
    { id: 'goal-japan', name: 'Vakantie Japan', target: 3000, current: 1150, deadline: '2026-08-01', color: '#ec4899' },
    { id: 'goal-laptop', name: 'Nieuwe laptop', target: 1800, current: 800, deadline: '2026-03-01', color: '#6366f1' },
  ]

  const rules: AppState['rules'] = [
    { id: 'rule-1', keyword: 'albert heijn', categoryId: 'cat-boodschappen' },
    { id: 'rule-2', keyword: 'jumbo', categoryId: 'cat-boodschappen' },
    { id: 'rule-3', keyword: 'lidl', categoryId: 'cat-boodschappen' },
    { id: 'rule-4', keyword: 'ns ', categoryId: 'cat-vervoer' },
    { id: 'rule-5', keyword: 'netflix', categoryId: 'cat-abonnementen' },
    { id: 'rule-6', keyword: 'spotify', categoryId: 'cat-abonnementen' },
    { id: 'rule-7', keyword: 'salaris', categoryId: 'cat-salaris' },
    { id: 'rule-8', keyword: 'huur', categoryId: 'cat-wonen' },
    { id: 'rule-9', keyword: 'vattenfall', categoryId: 'cat-energie' },
    { id: 'rule-10', keyword: 'basic-fit', categoryId: 'cat-sport' },
  ]

  const transactions: Transaction[] = []
  let seq = 0
  const add = (
    date: string,
    description: string,
    amount: number,
    categoryId: string,
    accountId = 'acc-betaal',
  ) => {
    transactions.push({ id: `tx-demo-${seq++}`, date, description, amount: round2(amount), categoryId, accountId })
  }

  const now = new Date()
  const iso = (y: number, m: number, day: number) =>
    `${y}-${String(m).padStart(2, '0')}-${String(Math.min(day, 28)).padStart(2, '0')}`

  const groceries = ['Albert Heijn', 'Jumbo', 'Lidl', 'Plus']
  const restaurants = ['Spoon', 'Brococo', 'Baker & Roaster', 'De Kas', 'Taizé']
  const transport = ['NS trein reis', 'Shell tankstation', 'Parkeergarage Centrum', 'Uber rit']
  const clothing = ['Zalando order', 'H&M kleding', 'Coolcat shoes']
  const other = ['Bol.com order', 'Apotheek', 'Bloemen en planten']

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const y = d.getFullYear()
    const m = d.getMonth() + 1

    add(iso(y, m, 25), 'Salaris Acme BV', between(3400, 3550), 'cat-salaris')
    add(iso(y, m, 1), 'Huur appartement', -1125, 'cat-wonen')
    add(iso(y, m, 12), 'Vattenfall energie', -between(140, 190), 'cat-energie')
    add(iso(y, m, 18), 'KPN internet en tv', -between(45, 55), 'cat-abonnementen')
    add(iso(y, m, 20), 'Netflix', -12.99, 'cat-abonnementen')
    add(iso(y, m, 22), 'Spotify', -10.99, 'cat-abonnementen')
    add(iso(y, m, 5), 'Basic-Fit abonnement', -29.5, 'cat-sport')

    for (let w = 0; w < 4; w++) {
      add(iso(y, m, 2 + w * 7), `${pick(groceries)} boodschappen`, -between(45, 95), 'cat-boodschappen')
    }
    for (let t = 0; t < 3; t++) {
      add(iso(y, m, 3 + t * 9), pick(transport), -between(8, 55), 'cat-vervoer')
    }
    const nRest = 2 + Math.floor(rand() * 2)
    for (let r = 0; r < nRest; r++) {
      add(iso(y, m, 4 + r * 8), pick(restaurants), -between(18, 65), 'cat-restaurants')
    }
    if (rand() > 0.5) add(iso(y, m, 14), pick(clothing), -between(35, 120), 'cat-kleding')
    if (rand() > 0.6) add(iso(y, m, 16), pick(other), -between(15, 80), 'cat-overig')
    if (rand() > 0.7) add(iso(y, m, 27), 'Freelance project', between(250, 600), 'cat-freelance')
  }

  return { accounts, categories, transactions, budgets, goals, rules }
}

export function emptyState(): AppState {
  const base = demoState()
  return {
    accounts: base.accounts,
    categories: base.categories,
    transactions: [],
    budgets: [],
    goals: [],
    rules: base.rules,
  }
}
