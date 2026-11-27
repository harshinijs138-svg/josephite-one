import { useState, type FormEvent } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { Avatar, Button, Card, Chip, Input, PageHeader, Select, Textarea } from '../components/ui'
import { useStore } from '../context/AppContext'
import { DEPARTMENTS } from '../data/options'
import { cn } from '../utils'
import type { Prefs, Theme } from '../types'

export default function Profile() {
  const { user, updateUser, theme, setTheme, toast, resetData } = useStore()
  const u = user!
  const [f, setF] = useState({ name: u.name, department: u.department, year: u.year, bio: u.bio })
  const [err, setErr] = useState<Record<string, string>>({})
  const [skill, setSkill] = useState('')
  const [interest, setInterest] = useState('')
  const save = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (f.name.trim().length < 2) n.name = 'Enter your name.'
    if (f.bio.length > 240) n.bio = 'Keep your bio under 240 characters.'
    setErr(n)
    if (Object.keys(n).length) return
    updateUser(u.id, { ...f, name: f.name.trim() }); toast('Profile saved')
  }
  const add = (k: 'skills' | 'interests', v: string, clear: () => void) => {
    const t = v.trim(); if (!t) return
    if (u[k].some((x) => x.toLowerCase() === t.toLowerCase())) return toast('Already added', 'info')
    updateUser(u.id, { [k]: [...u[k], t] }); clear()
  }
  const toggle = (k: keyof Prefs) => updateUser(u.id, { prefs: { ...u.prefs, [k]: !u.prefs[k] } })
  const themes: [Theme, string, typeof Sun][] = [['light', 'Light', Sun], ['dark', 'Dark', Moon], ['system', 'System', Monitor]]
  const prefLabels: [keyof Prefs, string][] = [['email', 'Email notifications'], ['events', 'Event reminders'], ['opportunities', 'New opportunities'], ['announcements', 'Campus announcements']]
  return (
    <>
      <PageHeader title="Profile & settings" subtitle="Keep your details current. Skills drive your recommendations." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><div className="mb-4 flex items-center gap-3"><Avatar name={u.name} size={48} /><div><p className="font-display font-bold text-ink">{u.name}</p><p className="text-sm text-muted">{u.email} · {u.role}</p></div></div>
          <form onSubmit={save} className="space-y-4" noValidate>
            <Input label="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={err.name} />
            <div className="grid grid-cols-2 gap-3"><Select label="Department" value={f.department} onChange={(e) => setF({ ...f, department: e.target.value })}>{[...new Set([f.department, ...DEPARTMENTS])].map((d) => <option key={d}>{d}</option>)}</Select><Select label="Year" value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })}>{[...new Set([f.year, 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Postgraduate', 'Staff'])].map((d) => <option key={d}>{d}</option>)}</Select></div>
            <Textarea label="Bio" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} error={err.bio} hint={`${f.bio.length}/240`} />
            <Button type="submit" variant="accent">Save changes</Button>
          </form></Card>
        <div className="space-y-6">
          <Card><h2 className="mb-3 font-display font-bold text-ink">Skills and interests</h2>
            {(['skills', 'interests'] as const).map((k) => { const val = k === 'skills' ? skill : interest; const set = k === 'skills' ? setSkill : setInterest; return (
              <div key={k} className="mb-4"><p className="mb-2 text-sm font-medium capitalize text-ink">{k}</p>
                <div className="mb-2 flex flex-wrap gap-1.5">{u[k].length === 0 && <span className="text-sm text-muted">None added yet.</span>}{u[k].map((s) => <Chip key={s} onRemove={() => updateUser(u.id, { [k]: u[k].filter((x) => x !== s) })}>{s}</Chip>)}</div>
                <div className="flex gap-2"><input aria-label={`Add ${k}`} value={val} onChange={(e) => set(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(k, val, () => set('')) } }} placeholder={`Add a ${k === 'skills' ? 'skill' : 'interest'}`} className="flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink" /><Button size="sm" variant="outline" onClick={() => add(k, val, () => set(''))}>Add</Button></div></div>) })}
          </Card>
          <Card><h2 className="mb-3 font-display font-bold text-ink">Theme</h2>
            <div className="grid grid-cols-3 gap-2">{themes.map(([t, l, Icon]) => <button key={t} onClick={() => setTheme(t)} aria-pressed={theme === t} className={cn('flex flex-col items-center gap-1 rounded-lg border py-3 text-sm', theme === t ? 'border-accent bg-accent/10 text-ink' : 'border-line text-muted hover:text-ink')}><Icon size={18} />{l}</button>)}</div></Card>
          <Card><h2 className="mb-3 font-display font-bold text-ink">Notification preferences</h2>
            {prefLabels.map(([k, l]) => <label key={k} className="flex cursor-pointer items-center justify-between border-t border-line py-3 text-sm text-ink first:border-0">{l}<input type="checkbox" checked={u.prefs[k]} onChange={() => toggle(k)} className="h-4 w-4 accent-[#4169E1]" /></label>)}</Card>
          <Card><h2 className="mb-1 font-display font-bold text-ink">Local data</h2><p className="mb-3 text-sm text-muted">Everything is stored in this browser. Resetting clears all accounts and data.</p>
            <Button variant="danger" size="sm" onClick={() => { if (window.confirm('Reset all data in this browser?')) resetData() }}>Reset local data</Button></Card>
        </div>
      </div>
    </>
  )
}
