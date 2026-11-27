import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Clock, MapPin, Search, Users } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, Tabs } from '../components/ui'
import { useStore } from '../context/AppContext'
import { fmtDate } from '../utils'
import type { CampusEvent } from '../types'

const CATS = ['All', 'Workshop', 'Seminar', 'Cultural', 'Sports', 'Tech', 'Career']

export default function Events() {
  const { events, registrations, user, registeredCount } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [sort, setSort] = useState('date')
  const [tab, setTab] = useState<'All events' | 'My events'>('All events')
  const mine = registrations.filter((r) => r.userId === user!.id)
  const none = events.filter((e) => e.status === 'published').length === 0
  const list = useMemo(() => {
    let l = events.filter((e) => e.status === 'published')
    if (tab === 'My events') l = l.filter((e) => mine.some((r) => r.eventId === e.id))
    if (cat !== 'All') l = l.filter((e) => e.category === cat)
    if (q.trim()) l = l.filter((e) => `${e.title} ${e.venue} ${e.description}`.toLowerCase().includes(q.toLowerCase()))
    return [...l].sort((a, b) => (sort === 'date' ? a.date.localeCompare(b.date) : a.title.localeCompare(b.title)))
  }, [events, q, cat, sort, tab, mine])
  return (
    <>
      <PageHeader title="EventFlow" subtitle="Discover and register for campus events." />
      <div className="mb-5 flex flex-wrap items-center gap-3"><Tabs tabs={['All events', 'My events'] as const} value={tab} onChange={setTab} /></div>
      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_180px_160px]">
        <div className="relative"><Search size={16} className="absolute left-3 top-[38px] text-muted" /><Input label="Search" placeholder="Title, venue or topic" value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 34 }} /></div>
        <Select label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.map((c) => <option key={c}>{c}</option>)}</Select>
        <Select label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}><option value="date">Date</option><option value="title">Title</option></Select>
      </div>
      {list.length === 0 ? (none && tab === 'All events' ? <EmptyState icon={CalendarDays} title="No events yet" text="Events created by organizers will appear here." /> : <EmptyState icon={CalendarDays} title={tab === 'My events' ? "You haven't registered yet" : 'No events match'} text={tab === 'My events' ? 'Register for an event and it will show up here.' : 'Try a different search or category.'} action={tab === 'My events' ? <Button onClick={() => setTab('All events')}>Browse events</Button> : <Button variant="outline" onClick={() => { setQ(''); setCat('All') }}>Clear filters</Button>} />) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((e) => <EventCard key={e.id} e={e} reg={mine.find((r) => r.eventId === e.id)?.status} count={registeredCount(e)} />)}
        </div>
      )}
    </>
  )
}

function EventCard({ e, reg, count }: { e: CampusEvent; reg?: string; count: number }) {
  const { register_event, cancelRegistration } = useStore()
  return (
    <Card className="flex flex-col">
      <div className="mb-2 flex flex-wrap gap-2"><Badge tone="accent">{e.category}</Badge>{reg && <Badge tone={reg === 'confirmed' ? 'green' : 'amber'}>{reg === 'confirmed' ? 'Registered' : 'Waitlisted'}</Badge>}{count >= e.capacity && !reg && <Badge tone="red">Full</Badge>}</div>
      <Link to={`/app/events/${e.id}`} className="font-display text-lg font-bold text-ink hover:text-accent">{e.title}</Link>
      <p className="mt-1 line-clamp-2 text-sm text-muted">{e.description}</p>
      <div className="mt-3 space-y-1 text-xs text-muted"><p className="flex items-center gap-2"><CalendarDays size={14} />{fmtDate(e.date)} · {e.time}</p><p className="flex items-center gap-2"><MapPin size={14} />{e.venue}</p><p className="flex items-center gap-2"><Users size={14} />{count} / {e.capacity} registered</p></div>
      <div className="mt-4 flex gap-2">
        {reg ? <Button variant="outline" size="sm" onClick={() => cancelRegistration(e.id)}>Cancel registration</Button> : <Button size="sm" variant="accent" onClick={() => register_event(e)}>{count >= e.capacity ? 'Join waitlist' : 'Register'}</Button>}
        <Link to={`/app/events/${e.id}`}><Button size="sm" variant="ghost">Details</Button></Link>
      </div>
    </Card>
  )
}

export function EventDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { events, registrations, user, registeredCount, register_event, cancelRegistration } = useStore()
  const e = events.find((x) => x.id === id)
  if (!e) return <EmptyState icon={CalendarDays} title="Event not found" text="It may have been removed by an organizer." action={<Button onClick={() => nav('/app/events')}>Back to events</Button>} />
  const reg = registrations.find((r) => r.userId === user!.id && r.eventId === e.id)
  const count = registeredCount(e)
  const left = Math.max(0, e.capacity - count)
  return (
    <>
      <Link to="/app/events" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft size={14} />All events</Link>
      <Card className="max-w-3xl">
        <div className="mb-2 flex flex-wrap gap-2"><Badge tone="accent">{e.category}</Badge></div>
        <h1 className="font-display text-3xl font-extrabold text-ink">{e.title}</h1>
        <p className="mt-1 text-sm text-muted">Organized by {e.organizerName}</p>
        <div className="mt-5 grid gap-3 text-sm text-ink sm:grid-cols-2">
          <p className="flex items-center gap-2"><CalendarDays size={16} className="text-accent" />{fmtDate(e.date)}</p><p className="flex items-center gap-2"><Clock size={16} className="text-accent" />{e.time}</p>
          <p className="flex items-center gap-2"><MapPin size={16} className="text-accent" />{e.venue}</p><p className="flex items-center gap-2"><Users size={16} className="text-accent" />{left > 0 ? `${left} seats left` : 'Full, waitlist open'}</p>
        </div>
        <p className="mt-5 text-ink/90">{e.description}</p>
        <div className="mt-6 rounded-lg bg-bg p-4 text-sm">
          <p className="font-medium text-ink">Registration status</p>
          <p className="mt-1 text-muted">{!reg ? 'You have not registered for this event.' : reg.status === 'confirmed' ? 'Confirmed. Your seat is reserved.' : 'You are on the waitlist for this event.'}</p>
        </div>
        <div className="mt-5 flex gap-2">{reg ? <Button variant="outline" onClick={() => cancelRegistration(e.id)}>Cancel registration</Button> : <Button variant="accent" onClick={() => register_event(e)}>{left > 0 ? 'Register now' : 'Join waitlist'}</Button>}</div>
      </Card>
    </>
  )
}
