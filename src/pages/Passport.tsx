import { useState, type FormEvent } from 'react'
import { Award, BadgeCheck, Trophy } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, Modal, PageHeader, Select, Tabs } from '../components/ui'
import { useStore } from '../context/AppContext'
import { fmtDate } from '../utils'
import type { PassportEntry, PassportKind } from '../types'

const KINDS: PassportKind[] = ['Workshop', 'Hackathon', 'Competition', 'Volunteering', 'Certificate']
const statusUi = { pending: ['neutral', 'Self-reported, awaiting verification'], verified: ['green', 'Verified'], rejected: ['red', 'Not verified'] } as const

export default function Passport() {
  const { user, passport, addPassport } = useStore()
  const [tab, setTab] = useState<'All' | PassportKind>('All')
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ kind: 'Workshop' as PassportKind, title: '', org: '', date: '', note: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const mine = passport.filter((p) => p.userId === user!.id).sort((a, b) => b.date.localeCompare(a.date))
  const list = tab === 'All' ? mine : mine.filter((p) => p.kind === tab)
  const verified = mine.filter((p) => p.status === 'verified').length
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (f.title.trim().length < 3) n.title = 'Enter what you took part in.'
    if (!f.org.trim()) n.org = 'Enter the organiser or institution.'
    if (!f.date) n.date = 'Choose a date.'
    else if (new Date(f.date) > new Date()) n.date = 'Date cannot be in the future.'
    setErr(n)
    if (Object.keys(n).length) return
    addPassport({ kind: f.kind, title: f.title.trim(), org: f.org.trim(), date: f.date, note: f.note.trim() || undefined })
    setOpen(false); setF({ kind: 'Workshop', title: '', org: '', date: '', note: '' })
  }
  return (
    <>
      <PageHeader title="Josephite Passport" subtitle="Your achievement timeline. Entries you add are self-reported until an admin verifies them." action={<Button variant="accent" onClick={() => setOpen(true)}>Add entry</Button>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card><Trophy size={18} className="text-accent" /><p className="mt-2 font-display text-3xl font-extrabold text-ink">{mine.length}</p><p className="text-sm text-muted">Total entries</p></Card>
        <Card><BadgeCheck size={18} className="text-emerald-500" /><p className="mt-2 font-display text-3xl font-extrabold text-ink">{verified}</p><p className="text-sm text-muted">Verified</p></Card>
        <Card><Award size={18} className="text-amber-500" /><p className="mt-2 font-display text-3xl font-extrabold text-ink">{mine.filter((p) => p.status === 'pending').length}</p><p className="text-sm text-muted">Awaiting verification</p></Card>
      </div>
      <div className="mb-5"><Tabs tabs={['All', ...KINDS] as readonly ('All' | PassportKind)[]} value={tab} onChange={setTab} /></div>
      {list.length === 0 ? <EmptyState icon={Trophy} title="No entries yet" text="Add a workshop, hackathon, competition, volunteering activity or certificate." action={<Button onClick={() => setOpen(true)}>Add entry</Button>} /> : (
        <ol className="relative space-y-4 border-l border-line pl-6">
          {list.map((p: PassportEntry) => { const [tone, label] = statusUi[p.status]; return (
            <li key={p.id} className="relative"><span className="absolute -left-[31px] top-5 h-2.5 w-2.5 rounded-full bg-accent" />
              <Card className="!p-4"><div className="flex flex-wrap items-center gap-2"><Badge tone="accent">{p.kind}</Badge><Badge tone={tone}>{label}</Badge></div>
                <p className="mt-2 font-medium text-ink">{p.title}</p><p className="text-sm text-muted">{p.org} · {fmtDate(p.date)}</p>{p.note && <p className="mt-1 text-sm text-ink/80">{p.note}</p>}</Card></li>) })}
        </ol>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Add a passport entry">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Select label="Type" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as PassportKind })}>{KINDS.map((k) => <option key={k}>{k}</option>)}</Select>
          <Input label="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} error={err.title} />
          <Input label="Organiser or institution" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} error={err.org} />
          <Input label="Date" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} error={err.date} />
          <Input label="Certificate reference (optional)" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} hint="A reference or note only. Files are not uploaded in this demo." />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" variant="accent">Add entry</Button></div>
        </form>
      </Modal>
    </>
  )
}
