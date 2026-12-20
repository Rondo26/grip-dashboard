import { useState } from 'react'
import { useStore } from '../data/store'
import { incomeByCategory, monthTotals, spendingByCategory } from '../data/selectors'
import { currentMonthKey, eur, lastNMonths, monthLabel } from '../format'
import { DonutChart, GroupedBarChart } from '../components/charts'
import { Card, EmptyState } from '../components/ui'

export default function Cashflow() {
  const { state } = useStore()
  const [month, setMonth] = useState(currentMonthKey())

  const catById = new Map(state.categories.map((c) => [c.id, c]))
  const months = lastNMonths(6, month)
  const bars = months.map((m) => ({ month: m, ...monthTotals(state, m) }))

  const totals = monthTotals(state, month)
  const spending = [...spendingByCategory(state, month).entries()]
    .map(([categoryId, total]) => ({ categoryId, total, cat: catById.get(categoryId) }))
    .sort((a, b) => b.total - a.total)

  const incomes = [...incomeByCategory(state, month).entries()]
    .map(([categoryId, total]) => ({ categoryId, total, cat: catById.get(categoryId) }))
    .sort((a, b) => b.total - a.total)

  const donutData = spending.map((s) => ({
    label: s.cat?.name ?? 'Onbekend',
    value: s.total,
    color: s.cat?.color ?? '#64748b',
  }))

  const allMonths = [...new Set(state.transactions.map((t) => t.date.slice(0, 7)))].sort().reverse()
  if (!allMonths.includes(month)) allMonths.unshift(month)

  const topExpenses = state.transactions
    .filter((t) => t.amount < 0 && t.date.startsWith(month))
    .sort((a, b) => a.amount - b.amount)
    .slice(0, 5)

  return (
    <>
      <div className="toolbar">
        <div className="field" style={{ maxWidth: 260 }}>
          <label htmlFor="cf-month">Maand</label>
          <select id="cf-month" value={month} onChange={(e) => setMonth(e.target.value)}>
            {allMonths.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </select>
        </div>
        <span className="faint">
          Netto kasstroom {monthLabel(month)}:{' '}
          <b className={`num ${totals.income - totals.expenses >= 0 ? 'amount-pos' : 'amount-neg'}`}>
            {eur(totals.income - totals.expenses)}
          </b>
        </span>
      </div>

      <div className="grid cols-2">
        <Card title="Inkomen versus uitgaven" action={<span className="faint">laatste 6 maanden</span>}>
          <GroupedBarChart data={bars} />
          <div className="legend">
            <span className="item">
              <span className="swatch" style={{ background: 'var(--income)' }} /> Inkomen
            </span>
            <span className="item">
              <span className="swatch" style={{ background: 'var(--expense)' }} /> Uitgaven
            </span>
          </div>
        </Card>

        <Card title={`Uitgaven per categorie · ${monthLabel(month)}`}>
          {spending.length === 0 ? (
            <EmptyState icon="chart" title="Geen uitgaven deze maand" />
          ) : (
            <>
              <DonutChart data={donutData} centerLabel="{value}" />
              <div className="list mt">
                {spending.map((s) => (
                  <div className="row" key={s.categoryId}>
                    <span className="cat-dot" style={{ background: s.cat?.color ?? '#64748b' }} />
                    <div className="grow">
                      <div className="title">{s.cat?.name ?? 'Onbekend'}</div>
                      <div className="sub num">{((s.total / Math.max(totals.expenses, 1)) * 100).toFixed(0)}% van uitgaven</div>
                    </div>
                    <span className="num">{eur(s.total)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="grid cols-2 mt">
        <Card title={`Inkomensbronnen · ${monthLabel(month)}`}>
          {incomes.length === 0 ? (
            <EmptyState icon="arrow-up" title="Geen inkomsten deze maand" />
          ) : (
            <div className="list">
              {incomes.map((s) => (
                <div className="row" key={s.categoryId}>
                  <span className="cat-dot" style={{ background: s.cat?.color ?? '#15803d' }} />
                  <div className="grow">
                    <div className="title">{s.cat?.name ?? 'Onbekend'}</div>
                  </div>
                  <span className="num amount-pos">{eur(s.total)}</span>
                </div>
              ))}
              <div className="row">
                <div className="grow" style={{ fontWeight: 700 }}>
                  Totaal inkomen
                </div>
                <span className="num amount-pos" style={{ fontWeight: 700 }}>
                  {eur(totals.income)}
                </span>
              </div>
            </div>
          )}
        </Card>

        <Card title={`Grootste uitgaven · ${monthLabel(month)}`}>
          {topExpenses.length === 0 ? (
            <EmptyState icon="receipt" title="Geen uitgaven deze maand" />
          ) : (
            <div className="list">
              {topExpenses.map((t) => (
                <div className="row" key={t.id}>
                  <span className="cat-dot" style={{ background: catById.get(t.categoryId)?.color ?? '#64748b' }} />
                  <div className="grow">
                    <div className="title">{t.description}</div>
                    <div className="sub">{catById.get(t.categoryId)?.name ?? 'Onbekend'}</div>
                  </div>
                  <span className="num amount-neg">{eur(t.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
