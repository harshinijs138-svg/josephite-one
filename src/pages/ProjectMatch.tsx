import { useMemo, useState, type FormEvent } from 'react'
import { Rocket, Search } from 'lucide-react'
import { Avatar, Badge, Button, Card, Chip, EmptyState, Input, Modal, PageHeader, Select, Tabs, Textarea } from '../components/ui'
import { useStore } from '../context/AppContext'

export default function ProjectMatch() {
  const { user, users, projects, addProject, joinRequests, requestJoin, invites, invite } = useStore()
  const me = user!
  const [tab, setTab] = useState<'Projects' | 'Teammates'>('Projects')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ title: '', description: '', skills: '', spots: '2', stage: 'Idea' })
  const [err, setErr] = useState<Record<string, string>>({})
  const mine = me.skills.map((s) => s.toLowerCase())
  const score = (skills: string[]) => (skills.length ? Math.round((skills.filter((s) => mine.includes(s.toLowerCase())).length / skills.length) * 100) : 0)
  const list = useMemo(() => projects.filter((p) => `${p.title} ${p.description} ${p.skills.join(' ')}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => score(b.skills) - score(a.skills)), [projects, q, me.skills])
  const mates = useMemo(() => users.filter((s) => s.role === 'student' && s.id !== me.id && !s.suspended && `${s.name} ${s.skills.join(' ')}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => score(b.skills) - score(a.skills)), [users, q, me.id, me.skills])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    const skills = f.skills.split(',').map((s) => s.trim()).filter(Boolean)
    if (f.title.trim().length < 4) n.title = 'Give your project a title (4+ characters).'
    if (f.description.trim().length < 20) n.description = 'Describe the project in at least 20 characters.'
    if (!skills.length) n.skills = 'List at least one skill, separated by commas.'
    setErr(n)
    if (Object.keys(n).length) return
    addProject({ title: f.title.trim(), description: f.description.trim(), skills, spots: Number(f.spots), stage: f.stage })
    setOpen(false); setF({ title: '', description: '', skills: '', spots: '2', stage: 'Idea' })
  }
  return (
    <>
      <PageHeader title="Project Match" subtitle="Find projects that fit your skills, or list your own and find teammates. " action={<Button variant="accent" onClick={() => setOpen(true)}>List a project</Button>} />
      <div className="mb-5 flex flex-wrap items-end gap-3"><Tabs tabs={['Projects', 'Teammates'] as const} value={tab} onChange={setTab} /><div className="relative min-w-[220px] flex-1 max-w-sm"><Search size={16} className="absolute left-3 top-3 text-muted" /><input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search skills or titles" className="w-full rounded-lg border border-line bg-bg py-2.5 pl-9 pr-3 text-sm text-ink" /></div></div>
      {me.skills.length === 0 && <p className="mb-4 rounded-lg bg-accent/10 p-3 text-sm text-ink">Add skills in your profile to see match percentages.</p>}
      {tab === 'Projects' ? (list.length === 0 ? <EmptyState icon={Rocket} title="No projects found" text="List your own project to attract teammates." action={<Button onClick={() => setOpen(true)}>List a project</Button>} /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((p) => { const sent = joinRequests.includes(`${me.id}:${p.id}`); const own = p.ownerId === me.id; const m = score(p.skills); return (
            <Card key={p.id}>
              <div className="mb-2 flex flex-wrap gap-2"><Badge tone="accent">{p.stage}</Badge>{m > 0 && <Badge tone="green">{m}% match</Badge>}</div>
              <h3 className="font-display text-lg font-bold text-ink">{p.title}</h3><p className="text-xs text-muted">by {p.ownerName} · {p.spots} open spot{p.spots === 1 ? '' : 's'}</p>
              <p className="mt-2 text-sm text-ink/80">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{p.skills.map((s) => <Chip key={s}>{s}</Chip>)}</div>
              <div className="mt-4">{own ? <Badge>Your project</Badge> : <Button size="sm" variant={sent ? 'outline' : 'accent'} disabled={sent} onClick={() => requestJoin(p.id)}>{sent ? 'Request sent' : 'Request to join'}</Button>}</div>
            </Card>) })}
        </div>)
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {mates.map((s) => { const sent = invites.includes(`${me.id}:${s.id}`); const m = score(s.skills); return (
            <Card key={s.id} className="flex items-center gap-4"><Avatar name={s.name} size={44} />
              <div className="min-w-0 flex-1"><p className="font-medium text-ink">{s.name}</p><p className="text-xs text-muted">{s.department}{m > 0 ? ` · ${m}% skill overlap` : ''}</p><div className="mt-2 flex flex-wrap gap-1.5">{s.skills.length === 0 ? <span className="text-xs text-muted">No skills added yet</span> : s.skills.map((k) => <Chip key={k}>{k}</Chip>)}</div></div>
              <Button size="sm" variant={sent ? 'outline' : 'primary'} disabled={sent} onClick={() => invite(s.id)}>{sent ? 'Invited' : 'Invite'}</Button></Card>) })}
          {mates.length === 0 && <div className="md:col-span-2"><EmptyState icon={Rocket} title="No teammates yet" text={q ? 'No students match that skill.' : 'Other students will appear here once they create an account and add their skills.'} /></div>}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="List a project">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Input label="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} error={err.title} />
          <Textarea label="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} error={err.description} />
          <Input label="Skills needed" value={f.skills} onChange={(e) => setF({ ...f, skills: e.target.value })} error={err.skills} hint="Comma separated, e.g. React, Python" />
          <div className="grid grid-cols-2 gap-3"><Select label="Open spots" value={f.spots} onChange={(e) => setF({ ...f, spots: e.target.value })}>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</Select><Select label="Stage" value={f.stage} onChange={(e) => setF({ ...f, stage: e.target.value })}>{['Idea', 'Prototyping', 'Building'].map((n) => <option key={n}>{n}</option>)}</Select></div>
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" variant="accent">Publish listing</Button></div>
        </form>
      </Modal>
    </>
  )
}
