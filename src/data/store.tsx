import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import type { AppState, Budget, Category, Goal, Rule, Transaction } from '../types'
import { demoState, emptyState } from './demo'

const STORAGE_KEY = 'grip:v1'

export type Action =
  | { type: 'transaction/save'; value: Transaction }
  | { type: 'transaction/delete'; id: string }
  | { type: 'goal/save'; value: Goal }
  | { type: 'goal/delete'; id: string }
  | { type: 'budget/set'; value: Budget }
  | { type: 'budget/delete'; categoryId: string }
  | { type: 'category/add'; value: Category }
  | { type: 'category/delete'; id: string }
  | { type: 'rule/add'; value: Rule }
  | { type: 'rule/delete'; id: string }
  | { type: 'state/replace'; value: AppState }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'transaction/save': {
      const exists = state.transactions.some((t) => t.id === action.value.id)
      return {
        ...state,
        transactions: exists
          ? state.transactions.map((t) => (t.id === action.value.id ? action.value : t))
          : [...state.transactions, action.value],
      }
    }
    case 'transaction/delete':
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.id) }
    case 'goal/save': {
      const exists = state.goals.some((g) => g.id === action.value.id)
      return {
        ...state,
        goals: exists
          ? state.goals.map((g) => (g.id === action.value.id ? action.value : g))
          : [...state.goals, action.value],
      }
    }
    case 'goal/delete':
      return { ...state, goals: state.goals.filter((g) => g.id !== action.id) }
    case 'budget/set': {
      const exists = state.budgets.some((b) => b.categoryId === action.value.categoryId)
      return {
        ...state,
        budgets: exists
          ? state.budgets.map((b) => (b.categoryId === action.value.categoryId ? action.value : b))
          : [...state.budgets, action.value],
      }
    }
    case 'budget/delete':
      return { ...state, budgets: state.budgets.filter((b) => b.categoryId !== action.categoryId) }
    case 'category/add':
      return { ...state, categories: [...state.categories, action.value] }
    case 'category/delete':
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== action.id),
        budgets: state.budgets.filter((b) => b.categoryId !== action.id),
        rules: state.rules.filter((r) => r.categoryId !== action.id),
      }
    case 'rule/add':
      return { ...state, rules: [...state.rules, action.value] }
    case 'rule/delete':
      return { ...state, rules: state.rules.filter((r) => r.id !== action.id) }
    case 'state/replace':
      return action.value
    default:
      return state
  }
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppState
      if (parsed && Array.isArray(parsed.accounts) && Array.isArray(parsed.transactions)) return parsed
    }
  } catch {
    /* corrupte opslag negeren */
  }
  return demoState()
}

interface StoreValue {
  state: AppState
  dispatch: Dispatch<Action>
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* opslag vol of niet beschikbaar */
    }
  }, [state])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore moet binnen StoreProvider worden gebruikt')
  return ctx
}

export function resetDemo(dispatch: Dispatch<Action>): void {
  dispatch({ type: 'state/replace', value: demoState() })
}

export function wipeTransactions(dispatch: Dispatch<Action>): void {
  dispatch({ type: 'state/replace', value: emptyState() })
}

export function categorize(description: string, rules: Rule[], fallback: string): string {
  const d = description.toLowerCase()
  for (const rule of rules) {
    if (rule.keyword && d.includes(rule.keyword.toLowerCase())) return rule.categoryId
  }
  return fallback
}
