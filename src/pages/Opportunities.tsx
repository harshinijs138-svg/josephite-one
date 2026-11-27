import { useMemo, useState, type FormEvent } from 'react'
import { Bookmark, BookmarkCheck, Compass, Search, Trash2 } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, Modal, PageHeader, Select, Textarea } from '../components/ui'
import { useStore } from '../context/AppContext'
import { fmtDate } from '../utils'
import type { OppType, Opportunity } from '../types'

const TYPES = ['All', 'Internship', 'Hackathon', 'Competition', 'Workshop', 'Scholarship']
const blank = { title: '', org: '', type: 'Internship' as OppType, mode: 'Online', deadline: '', summary: '', tags: '' }

export default function Opportunities() {
  const { user, opportunities, savedOpps, appliedOpps, toggleSaved, markApplied, addOpportunity, removeOpportunity } = useStore()
  const me = user!
  const canPost = me.role !== 'student'
  const [q, setQ] = useState('')
  const [type, setType] = useState('All')
  const [only, setOnly] = useState('all')
  const [sel, setSel] = useState<Opportunity | null>(null)
  const [open, setOpen] = useState(false)
  const [f, setF] = useState(blank)
  const [err, setErr] = useState<Record<string, string>>({})
  const key = (id: string) => `${me.id}:${id}`
  const today = new Date().toISOString().slice(0, 10)
  const list = useMemo(() => opportunities.filter((o) => (type === 'All' || o.type === type) && `${o.title} ${o.org} ${o.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase()) && (only === 'all' || (only === 'saved' ? savedOpps.includes(key(o.id)) : appliedOpps.includes(key(o.id))))).sort((a, b) => a.deadline.localeCompare(b.deadline)), [opportunities, q, type, only, savedOpps, appliedOpps])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (f.title.trim().length < 4) n.title = 'Enter a title (4+ characters).'
    if (!f.org.trim()) n.org = 'Enter the organisation.'
    if (!f.deadline) n.deadline = 'Choose the application deadline.'
    if (f.summary.trim().length < 20) n.summary = 'Describe the opportunity in at least 20 characters.'
    setErr(n)
    if (Object.keys(n).length) return
    addOpportunity({ title: f.title.trim(), org: f.org.trim(), type: f.type, mode: f.mode, deadline: f.deadline, summary: f.summary.trim(), tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean) })
    setOpen(false); setF(blank)
  }
  return (
    <>
      <PageHeader title="Opportunity Radar" subtitle="Internships, hackathons, competitions, workshops and scholarships posted by organizers and admins." action={canPost ? <Button variant="accent" onClick={() => { setErr({}); setOpen(true) }}>Post opportunity</Button> : undefined} />
      {opportunities.length === 0 ? (
        <EmptyState icon={Compass} title="No opportunities yet" text={canPost ? 'Post the first opportunity and it will appear here for students.' : 'Opportunities posted by organizers and admins will appear here.'} action={canPost ? <Button onClick={() => setOpen(true)}>Post opportunity</Button> : undefined} />
      ) : (<>
        <div className="mb-6 grid gap-3 md:grid-cols-[1fr_180px_160px]">
          <div className="relative"><Search size={16} className="absolute left-3 top-[38px] text-muted" /><Input label="Search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Role, organisation or skill" style={{ paddingLeft: 34 }} /></div>
          <Select label="Type" value={type} onChange={(e) => setType(e.target.value)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</Select>
          <Select label="Show" value={only} onChange={(e) => setOnly(e.target.value)}><option value="all">All</option><option value="saved">Saved</option><option value="applied">Applied</option></Select>
        </div>
        {list.length === 0 ? <EmptyState icon={Compass} title="Nothing matches" text="No listings match these filters." action={<Button variant="outline" onClick={() => { setQ(''); setType('All'); setOnly('all') }}>Reset</Button>} /> : (
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((o) => { const saved = savedOpps.includes(key(o.id)); const applied = appliedOpps.includes(key(o.id)); const closed = o.deadline < today; return (
              <Card key={o.id}>
                <div className="mb-2 flex items-start justify-between gap-2"><div className="flex flex-wrap gap-2"><Badge tone="accent">{o.type}</Badge>{closed && <Badge tone="red">Closed</Badge>}{applied && <Badge tone="green">Applied</Badge>}</div>
                  <button onClick={() => toggleSaved(o.id)} aria-label={saved ? 'Remove from saved' : 'Save'} className="text-muted hover:text-accent">{saved ? <BookmarkCheck size={18} className="text-accent" /> : <Bookmark size={18} />}</button></div>
                <h3 className="font-display text-lg font-bold text-ink">{o.title}</h3><p className="text-sm text-muted">{o.org} · {o.mode}</p>
                <p className="mt-2 text-sm text-ink/80">{o.summary}</p>
                <p className="mt-3 text-xs text-muted">Deadline: {fmtDate(o.deadline)}</p>
                <div className="mt-4 flex gap-2"><Button size="sm" variant="outline" onClick={() => setSel(o)}>Details</Button>{!applied && !closed && <Button size="sm" variant="accent" onClick={() => markApplied(o.id)}>Mark as applied</Button>}
                  {(me.role === 'admin' || o.postedBy === me.id) && <Button size="sm" variant="ghost" aria-label={`Remove ${o.title}`} onClick={() => { if (window.confirm(`Remove "${o.title}"?`)) removeOpportunity(o.id) }}><Trash2 size={14} /></Button>}</div>
              </Card>) })}
          </div>
        )}
      </>)}
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.title ?? ''}>
        {sel && <div className="space-y-3 text-sm"><p className="text-muted">{sel.org} · {sel.type} · {sel.mode}</p><p className="text-ink/90">{sel.summary}</p>{sel.tags.length > 0 && <div className="flex flex-wrap gap-2">{sel.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>}
          <p className="text-muted">Deadline: {fmtDate(sel.deadline)}. Always confirm details with the organiser before applying.</p></div>}
      </Modal>
      <Modal open={open} onClose={() => setOpen(false)} title="Post an opportunity">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Input label="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} error={err.title} />
          <Input label="Organisation" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} error={err.org} />
          <div className="grid grid-cols-2 gap-3"><Select label="Type" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as OppType })}>{TYPES.slice(1).map((t) => <option key={t}>{t}</option>)}</Select><Select label="Mode" value={f.mode} onChange={(e) => setF({ ...f, mode: e.target.value })}>{['Online', 'On campus', 'Hybrid', 'Remote', 'Application'].map((t) => <option key={t}>{t}</option>)}</Select></div>
          <Input label="Deadline" type="date" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} error={err.deadline} />
          <Textarea label="Summary" value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} error={err.summary} />
          <Input label="Tags (optional)" value={f.tags} onChange={(e) => setF({ ...f, tags: e.target.value })} hint="Comma separated, e.g. React, Python" />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" variant="accent">Post</Button></div>
        </form>
      </Modal>
    </>
  )
}
