import { useRef, useState, type FormEvent } from 'react'
import { resetDemo, useStore, wipeTransactions } from '../data/store'
import { downloadFile, uid } from '../format'
import type { AppState } from '../types'
import { useTheme } from '../theme'
import { Button, Card, IconButton, useToast } from '../components/ui'
import { Icon } from '../components/icons'

const COLORS = ['#0d9488', '#6366f1', '#ec4899', '#f59e0b', '#3b82f6', '#84cc16', '#8b5cf6', '#64748b']

export default function Settings() {
  const { state, dispatch } = useStore()
  const { theme, setTheme } = useTheme()
  const toast = useToast()
  const importRef = useRef<HTMLInputElement>(null)

  const [catName, setCatName] = useState('')
  const [catKind, setCatKind] = useState<'expense' | 'income'>('expense')
  const [catColor, setCatColor] = useState(COLORS[0])

  const [ruleKeyword, setRuleKeyword] = useState('')
  const [ruleCategory, setRuleCategory] = useState(state.categories[0]?.id ?? '')

  const catById = new Map(state.categories.map((c) => [c.id, c]))

  const addCategory = (e: FormEvent) => {
    e.preventDefault()
    if (!catName.trim()) return
    dispatch({
      type: 'category/add',
      value: { id: uid(), name: catName.trim(), kind: catKind, color: catColor },
    })
    setCatName('')
    toast('Categorie toegevoegd')
  }

  const addRule = (e: FormEvent) => {
    e.preventDefault()
    if (!ruleKeyword.trim() || !ruleCategory) return
    dispatch({
      type: 'rule/add',
      value: { id: uid(), keyword: ruleKeyword.trim().toLowerCase(), categoryId: ruleCategory },
    })
    setRuleKeyword('')
    toast('Trefwoordregel toegevoegd')
  }

  const exportJson = () => {
    downloadFile(`grip-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 2))
    toast('Backup gedownload')
  }

  const importJson = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState
        if (
          !parsed ||
          !Array.isArray(parsed.accounts) ||
          !Array.isArray(parsed.categories) ||
          !Array.isArray(parsed.transactions)
        ) {
          toast('Ongeldig backup-bestand')
          return
        }
        dispatch({
          type: 'state/replace',
          value: {
            accounts: parsed.accounts,
            categories: parsed.categories,
            transactions: parsed.transactions,
            budgets: Array.isArray(parsed.budgets) ? parsed.budgets : [],
            goals: Array.isArray(parsed.goals) ? parsed.goals : [],
            rules: Array.isArray(parsed.rules) ? parsed.rules : [],
          },
        })
        toast('Backup geïmporteerd')
      } catch {
        toast('Kon bestand niet lezen')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="grid cols-2" style={{ alignItems: 'start' }}>
      <div className="grid" style={{ gap: 16 }}>
        <Card title="Weergave">
          <div className="field" style={{ maxWidth: 280 }}>
            <label>Thema</label>
            <div className="group" style={{ display: 'flex', gap: 8 }}>
              <Button variant={theme === 'light' ? 'primary' : 'default'} icon="sun" onClick={() => setTheme('light')}>
                Licht
              </Button>
              <Button variant={theme === 'dark' ? 'primary' : 'default'} icon="moon" onClick={() => setTheme('dark')}>
                Donker
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Categorieën">
          <div className="list">
            {state.categories.map((c) => (
              <div className="row" key={c.id}>
                <span className="cat-dot" style={{ background: c.color }} />
                <div className="grow">
                  <div className="title">{c.name}</div>
                  <div className="sub">{c.kind === 'expense' ? 'Uitgave' : 'Inkomen'}</div>
                </div>
                <IconButton
                  icon="trash"
                  label={`Categorie ${c.name} verwijderen`}
                  danger
                  onClick={() => {
                    if (window.confirm(`Categorie "${c.name}" verwijderen? Gekoppelde budgetten en regels worden ook verwijderd.`)) {
                      dispatch({ type: 'category/delete', id: c.id })
                      toast('Categorie verwijderd')
                    }
                  }}
                />
              </div>
            ))}
          </div>
          <div className="divider" />
          <form onSubmit={addCategory} className="filters">
            <div className="field grow">
              <label htmlFor="new-cat">Nieuwe categorie</label>
              <input
                id="new-cat"
                type="text"
                placeholder="Naam"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-cat-kind">Soort</label>
              <select id="new-cat-kind" value={catKind} onChange={(e) => setCatKind(e.target.value as 'expense' | 'income')}>
                <option value="expense">Uitgave</option>
                <option value="income">Inkomen</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="new-cat-color">Kleur</label>
              <input id="new-cat-color" type="color" value={catColor} onChange={(e) => setCatColor(e.target.value)} />
            </div>
            <Button type="submit" icon="plus" disabled={!catName.trim()}>
              Toevoegen
            </Button>
          </form>
        </Card>

        <Card title="Trefwoordregels">
          <p className="faint" style={{ marginBottom: 12 }}>
            Bij het toevoegen of importeren van transacties wordt de categorie automatisch ingevuld als de
            omschrijving een trefwoord bevat.
          </p>
          <div className="list">
            {state.rules.map((r) => (
              <div className="row" key={r.id}>
                <Icon name="search" size={15} />
                <div className="grow">
                  <div className="title">“{r.keyword}”</div>
                  <div className="sub">
                    → {catById.get(r.categoryId)?.name ?? 'Onbekend'}
                    {catById.get(r.categoryId) && (
                      <span className="cat-dot" style={{ background: catById.get(r.categoryId)!.color, marginLeft: 6 }} />
                    )}
                  </div>
                </div>
                <IconButton
                  icon="trash"
                  label="Regel verwijderen"
                  danger
                  onClick={() => dispatch({ type: 'rule/delete', id: r.id })}
                />
              </div>
            ))}
            {state.rules.length === 0 && <div className="faint">Nog geen regels.</div>}
          </div>
          <div className="divider" />
          <form onSubmit={addRule} className="filters">
            <div className="field grow">
              <label htmlFor="new-rule">Trefwoord</label>
              <input
                id="new-rule"
                type="text"
                placeholder="Bijv. albert heijn"
                value={ruleKeyword}
                onChange={(e) => setRuleKeyword(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-rule-cat">Categorie</label>
              <select id="new-rule-cat" value={ruleCategory} onChange={(e) => setRuleCategory(e.target.value)}>
                {state.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" icon="plus" disabled={!ruleKeyword.trim()}>
              Toevoegen
            </Button>
          </form>
        </Card>
      </div>

      <div className="grid" style={{ gap: 16 }}>
        <Card title="Gegevens">
          <p className="faint" style={{ marginBottom: 12 }}>
            Je gegevens worden lokaal in je browser opgeslagen (localStorage). Maak regelmatig een backup.
          </p>
          <div className="group" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button icon="download" onClick={exportJson}>
              Backup exporteren (JSON)
            </Button>
            <Button icon="upload" onClick={() => importRef.current?.click()}>
              Backup importeren
            </Button>
            <input
              ref={importRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) importJson(file)
                e.target.value = ''
              }}
            />
          </div>
        </Card>

        <Card title="Gevarenzone">
          <div className="notice" style={{ marginBottom: 14 }}>
            <Icon name="warning" />
            <span>Deze acties kunnen niet ongedaan worden gemaakt. Maak eerst een backup.</span>
          </div>
          <div className="group" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button
              onClick={() => {
                if (window.confirm('Demogegevens opnieuw laden? Je huidige gegevens worden vervangen.')) {
                  resetDemo(dispatch)
                  toast('Demogegevens herladen')
                }
              }}
            >
              Demodata herstellen
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (window.confirm('Alle transacties, budgetten en doelen wissen? Rekeningen en categorieën blijven staan.')) {
                  wipeTransactions(dispatch)
                  toast('Alle transacties gewist')
                }
              }}
            >
              Alle transacties wissen
            </Button>
          </div>
        </Card>

        <Card title="Over Grip">
          <div className="kv">
            <span className="k">Versie</span>
            <span>1.0.0</span>
          </div>
          <div className="kv">
            <span className="k">Transacties</span>
            <span className="num">{state.transactions.length}</span>
          </div>
          <div className="kv">
            <span className="k">Rekeningen</span>
            <span className="num">{state.accounts.length}</span>
          </div>
          <div className="kv">
            <span className="k">Opslag</span>
            <span>Lokaal in deze browser</span>
          </div>
        </Card>
      </div>
    </div>
  )
}
