import { useState, type FormEvent } from 'react'
import { useStore } from '../data/store'
import { spendingByCategory } from '../data/selectors'
import { currentMonthKey, eur, monthLabel, uid } from '../format'
import { Button, Card, CategoryBadge, EmptyState, IconButton, Modal, Progress, useToast } from '../components/ui'

function BudgetForm({
  categoryId,
  onClose,
}: {
  categoryId: string | null
  onClose: () => void
}) {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const existing = state.budgets.find((b) => b.categoryId === categoryId)
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '')
  const [newCategory, setNewCategory] = useState(
    state.categories.find((c) => c.kind === 'expense' && !state.budgets.some((b) => b.categoryId === c.id))?.id ??
      '',
  )

  const isEdit = categoryId !== null
  const available = state.categories.filter(
    (c) => c.kind === 'expense' && (isEdit || !state.budgets.some((b) => b.categoryId === c.id)),
  )
  const valid = Number(amount) > 0 && (isEdit ? true : newCategory !== '')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    dispatch({
      type: 'budget/set',
      value: { categoryId: isEdit ? (categoryId as string) : newCategory, amount: Number(amount) },
    })
    toast(isEdit ? 'Budget bijgewerkt' : 'Budget toegevoegd')
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Budget bewerken' : 'Budget toevoegen'} onClose={onClose}>
      <form onSubmit={submit}>
        {!isEdit && (
          <div className="field">
            <label htmlFor="budget-cat">Categorie</label>
            <select id="budget-cat" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} required>
              {available.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="budget-amount">Maandelijks budget (€)</label>
          <input
            id="budget-amount"
            type="number"
            min="0"
            step="0.01"
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            autoFocus={isEdit}
          />
        </div>
        <div className="modal-actions">
          <Button onClick={onClose}>Annuleren</Button>
          <Button type="submit" variant="primary" disabled={!valid}>
            Opslaan
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function Budget() {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const [formFor, setFormFor] = useState<string | null | 'new'>(null)

  const month = currentMonthKey()
  const spending = spendingByCategory(state, month)
  const catById = new Map(state.categories.map((c) => [c.id, c]))

  const rows = state.budgets
    .map((b) => ({
      ...b,
      cat: catById.get(b.categoryId),
      spent: spending.get(b.categoryId) ?? 0,
    }))
    .sort((a, b) => b.spent / Math.max(b.amount, 1) - a.spent / Math.max(a.amount, 1))

  const totalBudget = rows.reduce((s, r) => s + r.amount, 0)
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0)

  return (
    <>
      <div className="toolbar">
        <span className="muted">Bestedingen in {monthLabel(month)}</span>
        <Button icon="plus" variant="primary" onClick={() => setFormFor('new')}>
          Budget toevoegen
        </Button>
      </div>

      <Card>
        <div className="grid cols-3" style={{ alignItems: 'center' }}>
          <div>
            <div className="faint">Totaal budget</div>
            <div className="num" style={{ fontSize: 22, fontWeight: 700 }}>
              {eur(totalBudget)}
            </div>
          </div>
          <div>
            <div className="faint">Besteed</div>
            <div className="num" style={{ fontSize: 22, fontWeight: 700 }}>
              {eur(totalSpent)}
            </div>
          </div>
          <div>
            <div className="faint">Resterend</div>
            <div className={`num ${totalBudget - totalSpent < 0 ? 'bad' : 'good'}`} style={{ fontSize: 22, fontWeight: 700 }}>
              {eur(totalBudget - totalSpent)}
            </div>
          </div>
        </div>
        <div className="mt">
          <Progress value={totalSpent} max={totalBudget} />
        </div>
      </Card>

      {rows.length === 0 ? (
        <Card className="mt">
          <EmptyState icon="target" title="Nog geen budgetten" hint="Voeg een budget toe om bestedingen te bewaken." />
        </Card>
      ) : (
        <div className="grid cols-3 mt">
          {rows.map((row) => {
            const ratio = row.amount > 0 ? row.spent / row.amount : 0
            const over = ratio > 1
            const warn = !over && ratio > 0.85
            return (
              <Card key={row.categoryId}>
                <div className="card-head">
                  {row.cat ? <CategoryBadge name={row.cat.name} color={row.cat.color} /> : <span />}
                  <div className="row-actions">
                    <IconButton icon="edit" label="Budget bewerken" onClick={() => setFormFor(row.categoryId)} />
                    <IconButton
                      icon="trash"
                      label="Budget verwijderen"
                      danger
                      onClick={() => {
                        if (window.confirm('Budget voor deze categorie verwijderen?')) {
                          dispatch({ type: 'budget/delete', categoryId: row.categoryId })
                          toast('Budget verwijderd')
                        }
                      }}
                    />
                  </div>
                </div>
                <div className="num" style={{ fontSize: 21, fontWeight: 700 }}>
                  {eur(row.spent)}{' '}
                  <span className="faint" style={{ fontSize: 13, fontWeight: 500 }}>
                    van {eur(row.amount)}
                  </span>
                </div>
                <div className="mt" style={{ marginBottom: 10 }}>
                  <Progress value={row.spent} max={row.amount} />
                </div>
                <div className={`faint ${over ? 'bad' : warn ? '' : ''}`} style={over || warn ? { color: over ? 'var(--bad)' : 'var(--warn)' } : undefined}>
                  {over
                    ? `${eur(row.spent - row.amount)} overschreden`
                    : warn
                      ? `Nog ${eur(row.amount - row.spent)} over · let op`
                      : `Nog ${eur(row.amount - row.spent)} over`}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {formFor === 'new' && <BudgetForm categoryId={null} onClose={() => setFormFor(null)} />}
      {typeof formFor === 'string' && formFor !== 'new' && (
        <BudgetForm categoryId={formFor} onClose={() => setFormFor(null)} />
      )}
    </>
  )
}
