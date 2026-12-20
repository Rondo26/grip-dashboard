import { useState } from 'react'
import { useStore } from '../data/store'
import { accountBalance, balanceTrend, totalBalance } from '../data/selectors'
import { eur, lastNMonths } from '../format'
import type { AccountType } from '../types'
import { AreaChart, formatCompact } from '../components/charts'
import { Card } from '../components/ui'
import { Icon, type IconName } from '../components/icons'

const typeMeta: Record<AccountType, { label: string; icon: IconName }> = {
  betaal: { label: 'Betaalrekening', icon: 'card' },
  spaar: { label: 'Spaarrekening', icon: 'piggy' },
  buffer: { label: 'Buffer', icon: 'bank' },
  beleg: { label: 'Beleggingen', icon: 'chart' },
}

export default function Accounts() {
  const { state } = useStore()
  const [selected, setSelected] = useState('totaal')
  const months = lastNMonths(6)

  const trend = balanceTrend(state, months, selected === 'totaal' ? undefined : selected)
  const selectedName =
    selected === 'totaal' ? 'Alle rekeningen' : state.accounts.find((a) => a.id === selected)?.name ?? ''

  return (
    <>
      <div className="grid cols-3">
        {state.accounts.map((a) => {
          const meta = typeMeta[a.type] ?? typeMeta.betaal
          return (
            <Card key={a.id} className="account-card">
              <div className="top">
                <span className="icon" style={{ background: a.color }}>
                  <Icon name={meta.icon} />
                </span>
                <div>
                  <div style={{ fontWeight: 650 }}>{a.name}</div>
                  <div className="faint">{meta.label}</div>
                </div>
              </div>
              <div className="balance num">{eur(accountBalance(state, a.id))}</div>
              <div className="faint">huidig saldo</div>
            </Card>
          )
        })}
        <Card className="account-card">
          <div className="top">
            <span className="icon" style={{ background: 'var(--accent)' }}>
              <Icon name="wallet" />
            </span>
            <div>
              <div style={{ fontWeight: 650 }}>Totaal vermogen</div>
              <div className="faint">alle rekeningen</div>
            </div>
          </div>
          <div className="balance num">{eur(totalBalance(state))}</div>
          <div className="faint">som van alle saldi</div>
        </Card>
      </div>

      <Card className="mt" title="Saldoontwikkeling" action={<span className="faint">laatste 6 maanden</span>}>
        <div className="field" style={{ maxWidth: 280, marginBottom: 14 }}>
          <label htmlFor="acc-select">Weergave</label>
          <select id="acc-select" value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="totaal">Alle rekeningen</option>
            {state.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <AreaChart data={trend.map((d) => ({ month: d.month, value: d.balance }))} formatValue={formatCompact} />
        <div className="faint" style={{ marginTop: 8 }}>
          {selectedName} · eindsaldo {eur(trend[trend.length - 1]?.balance ?? 0)}
        </div>
      </Card>
    </>
  )
}
