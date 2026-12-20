export type AccountType = 'betaal' | 'spaar' | 'buffer' | 'beleg'

export interface Account {
  id: string
  name: string
  type: AccountType
  color: string
  initialBalance: number
}

export interface Category {
  id: string
  name: string
  color: string
  kind: 'expense' | 'income'
}

export interface Transaction {
  id: string
  date: string
  description: string
  amount: number
  categoryId: string
  accountId: string
}

export interface Budget {
  categoryId: string
  amount: number
}

export interface Goal {
  id: string
  name: string
  target: number
  current: number
  deadline: string
  color: string
}

export interface Rule {
  id: string
  keyword: string
  categoryId: string
}

export interface AppState {
  accounts: Account[]
  categories: Category[]
  transactions: Transaction[]
  budgets: Budget[]
  goals: Goal[]
  rules: Rule[]
}
