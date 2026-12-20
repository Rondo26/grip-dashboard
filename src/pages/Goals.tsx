import { useState, type FormEvent } from 'react'
import { useStore } from '../data/store'
import { eur, formatDate, pct, uid } from '../format'
import type { Goal } from '../types'
import { Button, Card, EmptyState, IconButton, Modal, Ring, useToast } from '../components/ui'

const COLORS = ['#0d9488', '#6366f1', '#ec4899', '#f59e0b', '#3b82f6', '#84cc16']

function monthsUntil(deadline: string): number {
  const d = new Date(`${deadline}T00:00:00`)
  const now = new Date()
  return Math.max((d.getFullYear() - now.getFullYear()) * 12 + (d.getMonth() - now.getMonth()), 0)
}

function GoalForm({ goal, onClose }: { goal: Goal | null; onClose: () => void }) {
  const { dispatch } = useStore()
  const toast = useToast()
  const isEdit = goal !== null

  const [name, setName] = useState(goal?.name ?? '')
  const [target, setTarget] = useState(goal ? String(goal.target) : '')
  const [current, setCurrent] = useState(goal ? String(goal.current) : '0')
  const [deadline, setDeadline] = useState(goal?.deadline ?? '')
  const [color, setColor] = useState(goal?.color ?? COLORS[0])

  const valid = name.trim() !== '' && Number(target) > 0 && deadline !== '' && Number(current) >= 0

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    dispatch({
      type: 'goal/save',
      value: {
        id: goal?.id ?? uid(),
        name: name.trim(),
        target: Number(target),
        current: Number(current),
        deadline,
        color,
      },
    })
    toast(isEdit ? 'Doel bijgewerkt' : 'Doel toegevoegd')
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Doel bewerken' : 'Nieuw spaardoel'} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="goal-name">Naam</label>
          <input
            id="goal-name"
            type="text"
            placeholder="Bijv. Vakantie Japan"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="goal-target">Doelbedrag (€)</label>
            <input
              id="goal-target"
              type="number"
              min="0"
              step="0.01"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="goal-current">Al gespaard (€)</label>
            <input
              id="goal-current"
              type="number"
              min="0"
              step="0.01"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="goal-deadline">Streefdatum</label>
            <input
              id="goal-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="goal-color">Kleur</label>
            <input id="goal-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          </div>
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

export default function Goals() {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const [formGoal, setFormGoal] = useState<Goal | null | 'new'>(null)

  return (
    <>
      <div className="toolbar">
        <span className="muted">Werk toe naar je spaardoelen</span>
        <Button icon="plus" variant="primary" onClick={() => setFormGoal('new')}>
          Doel toevoegen
        </Button>
      </div>

      {state.goals.length === 0 ? (
        <Card>
          <EmptyState icon="flag" title="Nog geen doelen" hint="Voeg je eerste spaardoel toe." />
        </Card>
      ) : (
        <div className="grid cols-3">
          {state.goals.map((g) => {
            const ratio = g.target > 0 ? g.current / g.target : 0
            const remaining = Math.max(g.target - g.current, 0)
            const months = monthsUntil(g.deadline)
            const perMonth = months > 0 ? remaining / months : null
            return (
              <Card key={g.id} className="goal-card">
                <Ring progress={ratio} color={g.color} label={pct(ratio * 100)} />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 650 }}>{g.name}</div>
                  <div className="sub num muted">
                    {eur(g.current)} van {eur(g.target)}
                  </div>
                  <div className="faint" style={{ marginTop: 4 }}>
                    Streefdatum {formatDate(g.deadline)}
                  </div>
                  <div className="faint num" style={{ marginTop: 2 }}>
                    {remaining <= 0
                      ? 'Doel gehaald!'
                      : perMonth !== null
                        ? `Nog ${eur(remaining)} · ${eur(perMonth)} per maand`
                        : `Nog ${eur(remaining)}`}
                  </div>
                  <div className="row-actions" style={{ justifyContent: 'flex-start', marginTop: 8 }}>
                    <IconButton icon="edit" label="Doel bewerken" onClick={() => setFormGoal(g)} />
                    <IconButton
                      icon="trash"
                      label="Doel verwijderen"
                      danger
                      onClick={() => {
                        if (window.confirm(`Doel "${g.name}" verwijderen?`)) {
                          dispatch({ type: 'goal/delete', id: g.id })
                          toast('Doel verwijderd')
                        }
                      }}
                    />
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {formGoal === 'new' && <GoalForm goal={null} onClose={() => setFormGoal(null)} />}
      {formGoal !== null && formGoal !== 'new' && <GoalForm goal={formGoal} onClose={() => setFormGoal(null)} />}
    </>
  )
}
