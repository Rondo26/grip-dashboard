import type { ReactNode } from 'react'
import { useStore } from '../data/store'
import { balanceTrend, monthTotals, spendingByCategory, totalBalance } from '../data/selectors'
import { eur, lastNMonths, monthLabel } from '../format'
import { AreaChart, formatCompact } from '../components/charts'
import { Card, CategoryBadge, EmptyState, Progress, Ring } from '../components/ui'
import { Icon } from '../components/icons'

function TrendBadge({
  diff,
  goodWhenDown = false,
  format,
}: {
  diff: number
  goodWhenDown?: boolean
  format: (abs: number) => string
}) {
  if (Math.abs(diff) < 0.005) {
    return <span className="trend flat">gelijk aan vorige maand</span>
  }
  const up = diff > 0
  const good = goodWhenDown ? !up : up
  return (
    <span className={`trend ${good ? 'up' : 'down'}`}>
      <Icon name={up ? 'arrow-up' : 'arrow-down'} size={13} />
      {format(Math.abs(diff))} t.o.v. vorige maand
    </span>
  )
}

function Kpi({ label, value, trend }: { label: string; value: string; trend: ReactNode }) {
  return (
    <Card className="kpi">
      <div className="label">{label}</div>
      <div className="value num">{value}</div>
      <div>{trend}</div>
    </Card>
  )
}

export default function Overview() {
  const { state } = useStore()
  const months = lastNMonths(6)
  const current = months[months.length - 1]
  const prev = months[months.length - 2]

  const totals = monthTotals(state, current)
  const prevTotals = monthTotals(state, prev)
  const balance = totalBalance(state)
  const trend = balanceTrend(state, months)
  const prevBalance = trend[trend.length - 2]?.balance ?? balance

  const savingsRate = totals.income > 0 ? ((totals.income - totals.expenses) / totals.income) * 100 : 0
  const prevSavingsRate =
    prevTotals.income > 0 ? ((prevTotals.income - prevTotals.expenses) / prevTotals.income) * 100 : 0

  const spending = spendingByCategory(state, current)
  const catById = new Map(state.categories.map((c) => [c.id, c]))
  const accById = new Map(state.accounts.map((a) => [a.id, a]))

  const budgetRows = state.budgets
    .map((b) => ({ ...b, cat: catById.get(b.categoryId), spent: spending.get(b.categoryId) ?? 0 }))
    .sort((a, b) => b.spent / Math.max(b.amount, 1) - a.spent / Math.max(a.amount, 1))
    .slice(0, 5)

  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)

  return (
    <>
      <div className="grid kpis">
        <Kpi
          label="Totale balans"
          value={eur(balance)}
          trend={<TrendBadge diff={balance - prevBalance} format={(a) => eur(a)} />}
        />
        <Kpi
          label={`Inkomen ${monthLabel(current)}`}
          value={eur(totals.income)}
          trend={<TrendBadge diff={totals.income - prevTotals.income} format={(a) => eur(a)} />}
        />
        <Kpi
          label={`Uitgaven ${monthLabel(current)}`}
          value={eur(totals.expenses)}
          trend={
            <TrendBadge diff={totals.expenses - prevTotals.expenses} goodWhenDown format={(a) => eur(a)} />
          }
        />
        <Kpi
          label="Spaarquote"
          value={`${savingsRate.toFixed(0)}%`}
          trend={
            <TrendBadge
              diff={savingsRate - prevSavingsRate}
              format={(a) => `${a.toFixed(0)} procentpunt`}
            />
          }
        />
      </div>

      <div className="grid split mt">
        <Card title="Balansontwikkeling" action={<span className="faint">laatste 6 maanden</span>}>
          <AreaChart data={trend.map((d) => ({ month: d.month, value: d.balance }))} formatValue={formatCompact} />
        </Card>
        <Card
          title="Budget deze maand"
          action={<a href="#/budget" className="faint">Alles bekijken →</a>}
        >
          {budgetRows.length === 0 ? (
            <EmptyState icon="target" title="Nog geen budgetten" hint="Stel budgetten in via de pagina Budget." />
          ) : (
            <div className="list">
              {budgetRows.map((row) => (
                <div className="row" key={row.categoryId}>
                  <span className="cat-dot" style={{ background: row.cat?.color ?? 'var(--text-3)' }} />
                  <div className="grow">
                    <div className="title">{row.cat?.name ?? 'Onbekend'}</div>
                    <div className="sub num">
                      {eur(row.spent)} van {eur(row.amount)}
                    </div>
                  </div>
                  <div style={{ width: 90 }}>
                    <Progress value={row.spent} max={row.amount} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid cols-2 mt">
        <Card title="Doelen" action={<a href="#/doelen" className="faint">Beheren →</a>}>
          {state.goals.length === 0 ? (
            <EmptyState icon="flag" title="Nog geen doelen" hint="Maak een spaardoel aan." />
          ) : (
            <div className="list">
              {state.goals.map((g) => (
                <div className="row" key={g.id}>
                  <Ring progress={g.target > 0 ? g.current / g.target : 0} color={g.color} size={52} />
                  <div className="grow">
                    <div className="title">{g.name}</div>
                    <div className="sub num">
                      {eur(g.current)} van {eur(g.target)}
                    </div>
                  </div>
                  <span className="faint num">{Math.round((g.current / Math.max(g.target, 1)) * 100)}%</span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card title="Recente transacties" action={<a href="#/transacties" className="faint">Alles bekijken →</a>}>
          {recent.length === 0 ? (
            <EmptyState title="Nog geen transacties" hint="Voeg een transactie toe of importeer een CSV-bestand." />
          ) : (
            <div className="list">
              {recent.map((t) => (
                <div className="row" key={t.id}>
                  <span className="cat-dot" style={{ background: catById.get(t.categoryId)?.color ?? 'var(--text-3)' }} />
                  <div className="grow">
                    <div className="title">{t.description}</div>
                    <div className="sub">
                      {accById.get(t.accountId)?.name ?? 'Onbekend'} · {catById.get(t.categoryId)?.name ?? 'Onbekend'}
                    </div>
                  </div>
                  <span className={`num ${t.amount >= 0 ? 'amount-pos' : 'amount-neg'}`}>{eur(t.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
