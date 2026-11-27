import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, UsersRound } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, Modal, PageHeader, Textarea } from '../components/ui'
import { useStore } from '../context/AppContext'
import type { Club } from '../types'

export default function Clubs() {
  const { clubs, clubApps, user, applyClub, withdrawClub, memberCount } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [view, setView] = useState<Club | null>(null)
  const [apply, setApply] = useState<Club | null>(null)
  const [reason, setReason] = useState('')
  const [err, setErr] = useState('')
  const cats = ['All', ...Array.from(new Set(clubs.map((c) => c.category)))]
  const list = useMemo(() => clubs.filter((c) => (cat === 'All' || c.category === cat) && `${c.name} ${c.description}`.toLowerCase().includes(q.toLowerCase())), [clubs, q, cat])
  const status = (id: string) => clubApps.find((a) => a.userId === user!.id && a.clubId === id)?.status
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (reason.trim().length < 20) return setErr('Tell the club a little more: at least 20 characters.')
    applyClub(apply!.id, reason.trim()); setApply(null); setReason(''); setErr('')
  }
  return (
    <>
      <PageHeader title="ClubSphere" subtitle="Explore student clubs and apply for membership." />
      {clubs.length === 0 ? (
        <EmptyState icon={UsersRound} title="No clubs yet" text="Clubs added by an admin will appear here, and you will be able to apply for membership." action={user!.role === 'admin' ? <Button onClick={() => nav('/app/admin')}>Go to admin to add a club</Button> : undefined} />
      ) : (<>
        <div className="relative mb-4 max-w-md"><Search size={16} className="absolute left-3 top-[38px] text-muted" /><Input label="Search clubs" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or interest" style={{ paddingLeft: 34 }} /></div>
        <div className="mb-6 flex flex-wrap gap-2">{cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`rounded-full border px-3 py-1 text-sm ${cat === c ? 'border-ink bg-ink text-bg' : 'border-line text-muted hover:text-ink'}`}>{c}</button>)}</div>
        {list.length === 0 ? <EmptyState icon={UsersRound} title="No clubs found" text="Try another search or category." action={<Button variant="outline" onClick={() => { setQ(''); setCat('All') }}>Clear filters</Button>} /> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((c) => { const st = status(c.id); const members = memberCount(c.id); return (
              <Card key={c.id} className="flex flex-col">
                <div className="mb-2 flex flex-wrap gap-2"><Badge tone="accent">{c.category}</Badge>{st === 'pending' && <Badge tone="amber">Application pending</Badge>}{st === 'approved' && <Badge tone="green">Member</Badge>}{st === 'rejected' && <Badge tone="red">Not approved</Badge>}</div>
                <h3 className="font-display text-lg font-bold text-ink">{c.name}</h3><p className="mt-1 flex-1 text-sm text-muted">{c.description}</p>
                <p className="mt-3 text-xs text-muted">{members} member{members === 1 ? '' : 's'}{c.meets ? ` · ${c.meets}` : ''}</p>
                <div className="mt-4 flex gap-2">
                  {st === 'pending' || st === 'approved' ? <Button size="sm" variant="outline" onClick={() => withdrawClub(c.id)}>{st === 'approved' ? 'Leave club' : 'Withdraw'}</Button> : <Button size="sm" variant="accent" onClick={() => setApply(c)}>{st === 'rejected' ? 'Apply again' : 'Apply'}</Button>}
                  <Button size="sm" variant="ghost" onClick={() => setView(c)}>Details</Button>
                </div>
              </Card>) })}
          </div>
        )}
      </>)}
      <Modal open={!!view} onClose={() => setView(null)} title={view?.name ?? ''}>
        {view && <div className="space-y-3 text-sm"><Badge tone="accent">{view.category}</Badge><p className="text-ink/90">{view.description}</p><p className="text-muted">{view.meets ? `Meets: ${view.meets} · ` : ''}{memberCount(view.id)} member{memberCount(view.id) === 1 ? '' : 's'}</p></div>}
      </Modal>
      <Modal open={!!apply} onClose={() => { setApply(null); setErr('') }} title={`Apply to ${apply?.name ?? ''}`}>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Textarea label="Why do you want to join?" value={reason} onChange={(e) => setReason(e.target.value)} error={err} hint="Don't include sensitive personal details." />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setApply(null)}>Cancel</Button><Button type="submit" variant="accent">Send application</Button></div>
        </form>
      </Modal>
    </>
  )
}
