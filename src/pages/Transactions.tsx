import { useRef, useState, type FormEvent } from 'react'
import { categorize, useStore } from '../data/store'
import {
  allMonthKeys,
  downloadFile,
  eur,
  formatDate,
  monthKey,
  monthLabel,
  todayISO,
  uid,
} from '../format'
import type { Transaction } from '../types'
import { Button, Card, CategoryBadge, EmptyState, IconButton, Modal, useToast } from '../components/ui'
import { Icon } from '../components/icons'

function normalizeDate(raw: string): string | null {
  let m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
  m = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  return null
}

function TransactionForm({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const isEdit = tx !== null
  const firstExpense = state.categories.find((c) => c.kind === 'expense')

  const [date, setDate] = useState(tx?.date ?? todayISO())
  const [description, setDescription] = useState(tx?.description ?? '')
  const [amount, setAmount] = useState(tx ? String(Math.abs(tx.amount)) : '')
  const [kind, setKind] = useState<'expense' | 'income'>(tx && tx.amount >= 0 ? 'income' : 'expense')
  const [categoryId, setCategoryId] = useState(tx?.categoryId ?? firstExpense?.id ?? '')
  const [accountId, setAccountId] = useState(tx?.accountId ?? state.accounts[0]?.id ?? '')
  const [categoryTouched, setCategoryTouched] = useState(isEdit)

  const categories = state.categories.filter((c) => c.kind === kind)

  const onDescription = (value: string) => {
    setDescription(value)
    if (!categoryTouched) {
      const guessed = categorize(value, state.rules, '')
      if (guessed) {
        const cat = state.categories.find((c) => c.id === guessed)
        if (cat && cat.kind === kind) setCategoryId(guessed)
      }
    }
  }

  const onKind = (value: 'expense' | 'income') => {
    setKind(value)
    setCategoryTouched(false)
    const first = state.categories.find((c) => c.kind === value)
    setCategoryId(first?.id ?? '')
  }

  const valid =
    date !== '' && description.trim() !== '' && Number(amount) > 0 && categoryId !== '' && accountId !== ''

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    const signed = kind === 'expense' ? -Math.abs(Number(amount)) : Math.abs(Number(amount))
    dispatch({
      type: 'transaction/save',
      value: { id: tx?.id ?? uid(), date, description: description.trim(), amount: signed, categoryId, accountId },
    })
    toast(isEdit ? 'Transactie bijgewerkt' : 'Transactie toegevoegd')
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Transactie bewerken' : 'Transactie toevoegen'} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="form-row">
          <div className="field">
            <label htmlFor="tx-date">Datum</label>
            <input id="tx-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="tx-amount">Bedrag (€)</label>
            <input
              id="tx-amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="tx-desc">Omschrijving</label>
          <input
            id="tx-desc"
            type="text"
            placeholder="Bijv. Albert Heijn boodschappen"
            value={description}
            onChange={(e) => onDescription(e.target.value)}
            required
          />
          {!categoryTouched && description && categorize(description, state.rules, '') && (
            <span className="hint">Categorie automatisch ingevuld op basis van je trefwoordregels.</span>
          )}
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="tx-kind">Soort</label>
            <select id="tx-kind" value={kind} onChange={(e) => onKind(e.target.value as 'expense' | 'income')}>
              <option value="expense">Uitgave</option>
              <option value="income">Inkomen</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="tx-cat">Categorie</label>
            <select
              id="tx-cat"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value)
                setCategoryTouched(true)
              }}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="tx-acc">Rekening</label>
          <select id="tx-acc" value={accountId} onChange={(e) => setAccountId(e.target.value)} required>
            {state.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="modal-actions">
          <Button onClick={onClose}>Annuleren</Button>
          <Button type="submit" variant="primary" disabled={!valid}>
            {isEdit ? 'Opslaan' : 'Toevoegen'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function escapeCsv(value: string): string {
  return /[;*"\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

export default function Transactions() {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const fileRef = useRef<HTMLInputElement>(null)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('alle')
  const [monthFilter, setMonthFilter] = useState('alle')
  const [kindFilter, setKindFilter] = useState<'alle' | 'inkomen' | 'uitgaven'>('alle')
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [showForm, setShowForm] = useState(false)

  const catById = new Map(state.categories.map((c) => [c.id, c]))
  const accById = new Map(state.accounts.map((a) => [a.id, a]))
  const months = allMonthKeys(state.transactions)

  const filtered = state.transactions
    .filter((t) => monthFilter === 'alle' || monthKey(t.date) === monthFilter)
    .filter((t) => categoryFilter === 'alle' || t.categoryId === categoryFilter)
    .filter((t) => kindFilter === 'alle' || (kindFilter === 'inkomen' ? t.amount >= 0 : t.amount < 0))
    .filter((t) => t.description.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date))

  const total = filtered.reduce((sum, t) => sum + t.amount, 0)

  const remove = (t: Transaction) => {
    if (window.confirm(`Transactie "${t.description}" verwijderen?`)) {
      dispatch({ type: 'transaction/delete', id: t.id })
      toast('Transactie verwijderd')
    }
  }

  const exportCsv = () => {
    const header = 'datum;omschrijving;bedrag;categorie;rekening'
    const rows = filtered.map((t) =>
      [
        t.date,
        t.description,
        String(t.amount).replace('.', ','),
        catById.get(t.categoryId)?.name ?? 'Onbekend',
        accById.get(t.accountId)?.name ?? 'Onbekend',
      ]
        .map(escapeCsv)
        .join(';'),
    )
    downloadFile('grip-transacties.csv', [header, ...rows].join('\n'), 'text/csv')
    toast('CSV-export gedownload')
  }

  const importCsv = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result)
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
      if (lines.length < 2) {
        toast('CSV-bestand bevat geen gegevens')
        return
      }
      const delimiter = lines[0].includes(';') ? ';' : ','
      const rows = lines.slice(1).map((l) => l.split(delimiter).map((s) => s.trim().replace(/^"|"$/g, '')))
      const catByName = new Map(state.categories.map((c) => [c.name.toLowerCase(), c.id]))
      const accByName = new Map(state.accounts.map((a) => [a.name.toLowerCase(), a.id]))
      const fallbackCat = state.categories.find((c) => c.kind === 'expense')?.id ?? ''
      let count = 0
      for (const cols of rows) {
        if (cols.length < 3) continue
        const [dateRaw, desc, amountRaw, catName, accName] = cols
        const date = normalizeDate(dateRaw ?? '')
        const amount = Number((amountRaw ?? '').replace(/[€\s]/g, '').replace(',', '.'))
        if (!date || !desc || Number.isNaN(amount) || amount === 0) continue
        const categoryId =
          (catName && catByName.get(catName.toLowerCase())) || categorize(desc, state.rules, fallbackCat)
        const accountId = (accName && accByName.get(accName.toLowerCase())) || state.accounts[0]?.id
        if (!accountId) continue
        dispatch({
          type: 'transaction/save',
          value: { id: uid(), date, description: desc, amount, categoryId, accountId },
        })
        count++
      }
      toast(count > 0 ? `${count} transacties geïmporteerd` : 'Geen geldige regels gevonden')
    }
    reader.readAsText(file)
  }

  return (
    <>
      <div className="toolbar">
        <div className="group">
          <Button icon="plus" variant="primary" onClick={() => setShowForm(true)}>
            Transactie toevoegen
          </Button>
          <Button icon="upload" onClick={() => fileRef.current?.click()}>
            CSV importeren
          </Button>
          <Button icon="download" onClick={exportCsv} disabled={filtered.length === 0}>
            CSV exporteren
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) importCsv(file)
              e.target.value = ''
            }}
          />
        </div>
        <span className="faint num">
          {filtered.length} transacties · saldo {eur(total)}
        </span>
      </div>

      <Card className="mt" >
        <div className="filters">
          <div className="field grow">
            <label htmlFor="filter-search">Zoeken</label>
            <input
              id="filter-search"
              type="search"
              placeholder="Omschrijving…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="filter-month">Maand</label>
            <select id="filter-month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}>
              <option value="alle">Alle maanden</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="filter-cat">Categorie</label>
            <select id="filter-cat" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="alle">Alle categorieën</option>
              {state.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="filter-kind">Soort</label>
            <select
              id="filter-kind"
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as typeof kindFilter)}
            >
              <option value="alle">Alles</option>
              <option value="inkomen">Inkomen</option>
              <option value="uitgaven">Uitgaven</option>
            </select>
          </div>
        </div>
      </Card>

      <Card className="mt">
        {filtered.length === 0 ? (
          <EmptyState title="Geen transacties gevonden" hint="Pas je filters aan of voeg een transactie toe." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Datum</th>
                  <th>Omschrijving</th>
                  <th>Categorie</th>
                  <th>Rekening</th>
                  <th className="right">Bedrag</th>
                  <th className="right">Acties</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const cat = catById.get(t.categoryId)
                  return (
                    <tr key={t.id}>
                      <td className="num" style={{ whiteSpace: 'nowrap' }}>
                        {formatDate(t.date)}
                      </td>
                      <td>{t.description}</td>
                      <td>
                        {cat ? (
                          <CategoryBadge name={cat.name} color={cat.color} />
                        ) : (
                          <span className="faint">Onbekend</span>
                        )}
                      </td>
                      <td className="muted">{accById.get(t.accountId)?.name ?? 'Onbekend'}</td>
                      <td className={`right num ${t.amount >= 0 ? 'amount-pos' : 'amount-neg'}`}>{eur(t.amount)}</td>
                      <td>
                        <div className="row-actions">
                          <IconButton icon="edit" label="Bewerken" onClick={() => setEditing(t)} />
                          <IconButton icon="trash" label="Verwijderen" danger onClick={() => remove(t)} />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showForm && <TransactionForm tx={null} onClose={() => setShowForm(false)} />}
      {editing && <TransactionForm tx={editing} onClose={() => setEditing(null)} />}
    </>
  )
}
