import { useId } from 'react'
import { monthShort } from '../format'

export interface AreaPoint {
  month: string
  value: number
}

export function AreaChart({
  data,
  formatValue,
  height = 230,
}: {
  data: AreaPoint[]
  formatValue: (n: number) => string
  height?: number
}) {
  const width = 720
  const padX = 44
  const padTop = 18
  const padBottom = 30
  const innerW = width - padX - 12
  const innerH = height - padTop - padBottom

  const values = data.map((d) => d.value)
  const min = Math.min(...values, 0)
  const max = Math.max(...values)
  const range = max - min || 1
  const lo = min - range * 0.08
  const hi = max + range * 0.08

  const x = (i: number) => padX + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW)
  const y = (v: number) => padTop + innerH - ((v - lo) / (hi - lo)) * innerH

  const linePath = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L${x(data.length - 1).toFixed(1)},${(padTop + innerH).toFixed(1)} L${x(0).toFixed(1)},${(padTop + innerH).toFixed(1)} Z`

  const ticks = 4
  const gridValues = Array.from({ length: ticks + 1 }, (_, i) => lo + ((hi - lo) * i) / ticks)

  const gradientId = useId()

  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Lijndiagram">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {gridValues.map((v, i) => (
        <g key={i}>
          <line className="grid-line" x1={padX} x2={width - 12} y1={y(v)} y2={y(v)} />
          <text className="axis-text" x={padX - 8} y={y(v) + 4} textAnchor="end">
            {formatValue(v)}
          </text>
        </g>
      ))}
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => (
        <g key={d.month}>
          <circle cx={x(i)} cy={y(d.value)} r="4" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2">
            <title>{`${monthShort(d.month)}: ${formatValue(d.value)}`}</title>
          </circle>
          <text className="axis-text" x={x(i)} y={height - 8} textAnchor="middle">
            {monthShort(d.month)}
          </text>
        </g>
      ))}
    </svg>
  )
}

export interface BarPoint {
  month: string
  income: number
  expenses: number
}

export function GroupedBarChart({ data, height = 250 }: { data: BarPoint[]; height?: number }) {
  const width = 720
  const padX = 52
  const padTop = 16
  const padBottom = 30
  const innerW = width - padX - 12
  const innerH = height - padTop - padBottom

  const max = Math.max(...data.flatMap((d) => [d.income, d.expenses]), 1)
  const y = (v: number) => padTop + innerH - (v / max) * innerH

  const groupW = innerW / Math.max(data.length, 1)
  const barW = Math.min(16, groupW / 3.2)

  const ticks = 4
  const gridValues = Array.from({ length: ticks + 1 }, (_, i) => (max * i) / ticks)

  const fmt = (v: number) => (v >= 1000 ? `€${Math.round(v / 100) / 10}k` : `€${Math.round(v)}`)

  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Staafdiagram inkomen en uitgaven">
      {gridValues.map((v, i) => (
        <g key={i}>
          <line className="grid-line" x1={padX} x2={width - 12} y1={y(v)} y2={y(v)} />
          <text className="axis-text" x={padX - 8} y={y(v) + 4} textAnchor="end">
            {fmt(v)}
          </text>
        </g>
      ))}
      {data.map((d, i) => {
        const center = padX + groupW * i + groupW / 2
        return (
          <g key={d.month}>
            <rect x={center - barW - 2} y={y(d.income)} width={barW} height={padTop + innerH - y(d.income)} rx="4" fill="var(--income)">
              <title>{`${monthShort(d.month)} inkomen: €${Math.round(d.income)}`}</title>
            </rect>
            <rect x={center + 2} y={y(d.expenses)} width={barW} height={padTop + innerH - y(d.expenses)} rx="4" fill="var(--expense)">
              <title>{`${monthShort(d.month)} uitgaven: €${Math.round(d.expenses)}`}</title>
            </rect>
            <text className="axis-text" x={center} y={height - 8} textAnchor="middle">
              {monthShort(d.month)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export interface DonutSlice {
  label: string
  value: number
  color: string
}

export function DonutChart({
  data,
  size = 200,
  centerLabel,
}: {
  data: DonutSlice[]
  size?: number
  centerLabel: string
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const r = size / 2 - 12
  const c = 2 * Math.PI * r
  let offset = 0

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Ringdiagram">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {total > 0 ? (
            data.map((d) => {
              const len = (d.value / total) * c
              const el = (
                <circle
                  key={d.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={d.color}
                  strokeWidth="22"
                  strokeDasharray={`${Math.max(len - 1.5, 0)} ${c - Math.max(len - 1.5, 0)}`}
                  strokeDashoffset={-offset}
                >
                  <title>{`${d.label}: ${centerLabel.replace('{value}', String(Math.round(d.value)))}`}</title>
                </circle>
              )
              offset += len
              return el
            })
          ) : (
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth="22" />
          )}
        </g>
        <text x="50%" y="47%" textAnchor="middle" style={{ fill: 'var(--text-3)', fontSize: 11 }}>
          Totaal
        </text>
        <text
          x="50%"
          y="58%"
          textAnchor="middle"
          style={{ fill: 'var(--text)', fontSize: 17, fontWeight: 700 }}
        >
          {formatCompact(total)}
        </text>
      </svg>
    </div>
  )
}

export function formatCompact(v: number): string {
  return v >= 1000 ? `€${(v / 1000).toFixed(1).replace('.', ',')}k` : `€${Math.round(v)}`
}
