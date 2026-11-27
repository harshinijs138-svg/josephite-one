import { useState, type FormEvent } from 'react'
import { HeartHandshake } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, Tabs, Textarea } from '../components/ui'
import { useStore } from '../context/AppContext'
import { fmtDateTime } from '../utils'
import type { RequestStatus } from '../types'

const FLOW: RequestStatus[] = ['Submitted', 'In review', 'In progress', 'Resolved']
type Tab = 'New request' | 'My requests' | 'All requests'
const CATS = ['Facility issue', 'Academic support', 'IT help', 'Library', 'General query']

export default function CampusCare() {
  const { user, users, requests, addRequest, setRequestStatus } = useStore()
  const [tab, setTab] = useState<Tab>('New request')
  const [f, setF] = useState({ category: CATS[0], subject: '', description: '', location: '', priority: 'Normal' as 'Normal' | 'Urgent' })
  const [err, setErr] = useState<Record<string, string>>({})
  const mine = requests.filter((r) => r.userId === user!.id)
  const isAdmin = user!.role === 'admin'
  const shown = tab === 'All requests' ? requests : mine
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (f.subject.trim().length < 5) n.subject = 'Add a short subject (5+ characters).'
    if (f.description.trim().length < 20) n.description = 'Describe the issue in at least 20 characters.'
    setErr(n)
    if (Object.keys(n).length) return
    addRequest({ ...f, subject: f.subject.trim(), description: f.description.trim(), location: f.location.trim() })
    setF({ category: CATS[0], subject: '', description: '', location: '', priority: 'Normal' }); setTab('My requests')
  }
  return (
    <>
      <PageHeader title="CampusCare" subtitle="Report a facility issue or ask for support, then follow its status." />
      <div className="mb-5"><Tabs tabs={(isAdmin ? ['New request', 'My requests', 'All requests'] : ['New request', 'My requests']) as readonly Tab[]} value={tab} onChange={setTab} /></div>
      {tab === 'New request' ? (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card><form onSubmit={submit} className="space-y-4" noValidate>
            <div className="grid gap-3 sm:grid-cols-2"><Select label="Category" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</Select><Select label="Priority" value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value as 'Normal' | 'Urgent' })}><option>Normal</option><option>Urgent</option></Select></div>
            <Input label="Subject" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} error={err.subject} />
            <Textarea label="What happened?" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} error={err.description} />
            <Input label="Location (optional)" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} placeholder="e.g. Block B, Room 204" />
            <Button type="submit" variant="accent">Submit request</Button>
          </form></Card>
          <Card className="h-fit text-sm text-muted"><h2 className="mb-2 font-display font-bold text-ink">Before you submit</h2>
            <p>Please don't include ID numbers, health details or other sensitive personal information. Describe the issue only.</p>
            <p className="mt-3">Requests are stored in this browser and are not sent to campus staff in this build. For anything urgent or involving safety, contact your institution's official support services or emergency services directly.</p></Card>
        </div>
      ) : shown.length === 0 ? <EmptyState icon={HeartHandshake} title="No requests yet" text={tab === 'All requests' ? 'Requests submitted by students will appear here.' : 'Requests you submit will appear here with their status.'} action={<Button onClick={() => setTab('New request')}>New request</Button>} /> : (
        <div className="space-y-4">
          {shown.map((r) => { const idx = FLOW.indexOf(r.status); return (
            <Card key={r.id}>
              <div className="flex flex-wrap items-center gap-2"><Badge tone="accent">{r.category}</Badge>{r.priority === 'Urgent' && <Badge tone="red">Urgent</Badge>}<Badge tone={r.status === 'Resolved' ? 'green' : r.status === 'Cancelled' ? 'red' : 'amber'}>{r.status}</Badge></div>
              <h3 className="mt-2 font-display font-bold text-ink">{r.subject}</h3><p className="text-sm text-muted">{r.description}</p>
              <p className="mt-1 text-xs text-muted">{tab === 'All requests' && `${users.find((u) => u.id === r.userId)?.name ?? 'Student'} · `}{r.location && `${r.location} · `}Submitted {fmtDateTime(r.at)}</p>
              {r.status !== 'Cancelled' && <div className="mt-4 flex gap-1" aria-label="Progress">{FLOW.map((s, i) => <div key={s} className="flex-1"><div className={`h-1.5 rounded-full ${i <= idx ? 'bg-accent' : 'bg-ink/10'}`} /><p className="mt-1 text-[11px] text-muted">{s}</p></div>)}</div>}
              <div className="mt-3 flex gap-2">
                {isAdmin && idx >= 0 && idx < 3 && <Button size="sm" variant="outline" onClick={() => setRequestStatus(r.id, FLOW[idx + 1])}>Move to {FLOW[idx + 1]}</Button>}
                {r.userId === user!.id && r.status !== 'Resolved' && r.status !== 'Cancelled' && <Button size="sm" variant="ghost" onClick={() => setRequestStatus(r.id, 'Cancelled')}>Cancel request</Button>}
              </div>
            </Card>) })}
        </div>
      )}
    </>
  )
}
