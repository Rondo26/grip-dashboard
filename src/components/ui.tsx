import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Icon, type IconName } from './icons'
import { uid } from '../format'

export function Card({
  title,
  action,
  children,
  className = '',
}: {
  title?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="card-head">
          {title ? <h2>{title}</h2> : <span />}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Button({
  children,
  onClick,
  variant = 'default',
  size = 'default',
  icon,
  type = 'button',
  disabled = false,
}: {
  children?: ReactNode
  onClick?: () => void
  variant?: 'default' | 'primary' | 'danger'
  size?: 'default' | 'sm'
  icon?: IconName
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  return (
    <button
      type={type}
      className={`btn ${variant} ${size === 'sm' ? 'sm' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
}

export function IconButton({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon: IconName
  label: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      type="button"
      className="icon-btn"
      title={label}
      aria-label={label}
      onClick={onClick}
      style={danger ? { color: 'var(--bad)' } : undefined}
    >
      <Icon name={icon} />
    </button>
  )
}

export function CategoryBadge({ name, color }: { name: string; color: string }) {
  return (
    <span className="badge">
      <span className="dot" style={{ background: color }} />
      {name}
    </span>
  )
}

export function Progress({ value, max }: { value: number; max: number }) {
  const ratio = max > 0 ? value / max : 0
  const over = ratio > 1
  return (
    <div className={`progress ${over ? 'over' : ''}`}>
      <div style={{ width: `${Math.min(ratio * 100, 100)}%` }} />
    </div>
  )
}

export function Ring({
  progress,
  color,
  size = 74,
  label,
}: {
  progress: number
  color: string
  size?: number
  label?: string
}) {
  const r = (size - 10) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(1, progress))
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle className="track" cx={size / 2} cy={size / 2} r={r} />
        <circle
          className="fill"
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
        />
      </svg>
      {label && <span className="pct">{label}</span>}
    </div>
  )
}

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h3>{title}</h3>
          <IconButton icon="x" label="Sluiten" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  )
}

export function EmptyState({ icon = 'receipt', title, hint }: { icon?: IconName; title: string; hint?: string }) {
  return (
    <div className="empty">
      <Icon name={icon} size={34} />
      <div style={{ fontWeight: 600, color: 'var(--text-2)' }}>{title}</div>
      {hint && <div className="faint" style={{ marginTop: 4 }}>{hint}</div>}
    </div>
  )
}

interface ToastItem {
  id: string
  message: string
}

const ToastContext = createContext<(message: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const push = useCallback((message: string) => {
    const id = uid()
    setToasts((prev) => [...prev, { id, message }])
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200)
  }, [])
  const value = useMemo(() => push, [push])
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div id="toasts">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): (message: string) => void {
  return useContext(ToastContext)
}
