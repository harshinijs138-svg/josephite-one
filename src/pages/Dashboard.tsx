import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Bell, CalendarDays, Compass, HeartHandshake, Rocket, Trophy, UsersRound } from 'lucide-react'
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton, useFakeLoad } from '../components/ui'
import { useStore } from '../context/AppContext'
import { fmtDate, fmtDateTime } from '../utils'

export default function Dashboard() {
  const { user, events, registrations, clubApps, savedOpps, passport, announcements, notices, readNotices, requests, opportunities } = useStore()
  const nav = useNavigate()
  const ready = useFakeLoad()
  const me = user!
  const today = new Date().toISOString().slice(0, 10)
  const myRegs = registrations.filter((r) => r.userId === me.id)
  const upcoming = useMemo(() => {
    const mine = myRegs.map((r) => events.find((e) => e.id === r.eventId)).filter(Boolean) as typeof events
    const pool = mine.length ? mine : events.filter((e) => e.status === 'published' && e.date >= today)
    return [...pool].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3)
  }, [events, myRegs])
  const recommended = useMemo(() => {
    const keys = [...me.skills, ...me.interests].map((s) => s.toLowerCase())
    return opportunities.filter((o) => o.deadline >= today).map((o) => ({ o, score: o.tags.filter((t) => keys.includes(t.toLowerCase())).length })).sort((a, b) => b.score - a.score || a.o.deadline.localeCompare(b.o.deadline)).slice(0, 3)
  }, [me, opportunities, today])
  const unread = notices.filter((n) => !readNotices.includes(`${me.id}:${n.id}`)).length
  const myPassport = passport.filter((p) => p.userId === me.id)
  const stats = [
    { label: 'Events registered', value: myRegs.length, icon: CalendarDays },
    { label: 'Club applications', value: clubApps.filter((c) => c.userId === me.id).length, icon: UsersRound },
    { label: 'Saved opportunities', value: savedOpps.filter((k) => k.startsWith(me.id + ':')).length, icon: Compass },
    { label: 'Passport entries', value: myPassport.length, icon: Trophy },
  ]
  const chart = ['Workshop', 'Hackathon', 'Competition', 'Volunteering', 'Certificate'].map((k) => ({ name: k, count: myPassport.filter((p) => p.kind === k).length }))
  const quick = [
    { label: 'Browse events', to: '/app/events', icon: CalendarDays }, { label: 'Find a club', to: '/app/clubs', icon: UsersRound },
    { label: 'Find teammates', to: '/app/projects', icon: Rocket }, { label: 'Get support', to: '/app/care', icon: HeartHandshake },
  ]
  if (!ready) return <div className="space-y-4"><Skeleton className="h-10 w-72" /><div className="grid gap-4 sm:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24" />)}</div><Skeleton className="h-64" /></div>
  return (
    <>
      <PageHeader title={`Welcome back, ${me.name.split(' ')[0]}`} subtitle={`${me.department} · ${me.year}. Here's what's happening today.`} action={unread > 0 ? <Button variant="outline" size="sm" onClick={() => nav('/app/notifications')}><Bell size={14} />{unread} unread</Button> : undefined} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => <Card key={label}><Icon size={18} className="text-accent" /><p className="mt-3 font-display text-3xl font-extrabold text-ink">{value}</p><p className="text-sm text-muted">{label}</p></Card>)}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quick.map(({ label, to, icon: Icon }) => <Link key={to} to={to} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4 text-sm font-medium text-ink transition hover:border-accent"><Icon size={18} className="text-accent" />{label}</Link>)}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-display font-bold text-ink">{myRegs.length ? 'Your upcoming events' : 'Upcoming events'}</h2><Link to="/app/events" className="text-sm text-accent hover:underline">All events</Link></div>
            {upcoming.length === 0 ? <EmptyState icon={CalendarDays} title="Nothing scheduled" text="Browse EventFlow to find something to attend." /> : upcoming.map((e) => (
              <Link key={e.id} to={`/app/events/${e.id}`} className="flex items-center justify-between gap-3 border-t border-line py-3 first:border-0">
                <div><p className="text-sm font-medium text-ink">{e.title}</p><p className="text-xs text-muted">{fmtDate(e.date)} · {e.time} · {e.venue}</p></div><Badge tone="accent">{e.category}</Badge>
              </Link>))}
          </Card>
          <Card>
            <h2 className="mb-3 font-display font-bold text-ink">Recommended opportunities</h2>
            {recommended.length === 0 ? <EmptyState icon={Compass} title="No opportunities yet" text="Opportunities posted by organizers and admins will appear here." /> : recommended.map(({ o, score }) => (
              <Link key={o.id} to="/app/opportunities" className="flex items-center justify-between gap-3 border-t border-line py-3 first:border-0">
                <div><p className="text-sm font-medium text-ink">{o.title}</p><p className="text-xs text-muted">{o.org} · deadline {fmtDate(o.deadline)}</p></div>
                <div className="flex gap-1">{score > 0 && <Badge tone="green">Skill match</Badge>}</div>
              </Link>))}
          </Card>
          <Card>
            <h2 className="mb-1 font-display font-bold text-ink">Your activity</h2><p className="mb-3 text-xs text-muted">Passport entries by type</p>
            {myPassport.length === 0 ? <p className="text-sm text-muted">Add entries in your Passport to see your activity here.</p> : <div className="h-48"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgb(148 163 184 / 0.25)" /><XAxis dataKey="name" tick={{ fontSize: 11, fill: 'rgb(148 163 184)' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'rgb(148 163 184)' }} axisLine={false} tickLine={false} width={24} /><Tooltip cursor={{ fill: 'rgb(148 163 184 / 0.12)' }} /><Bar dataKey="count" fill="#4169E1" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>}
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 font-display font-bold text-ink">Announcements</h2>
            {announcements.length === 0 ? <p className="text-sm text-muted">No announcements yet.</p> : announcements.slice(0, 3).map((a) => <div key={a.id} className="border-t border-line py-3 first:border-0"><p className="flex items-center gap-2 text-sm font-medium text-ink">{a.title}</p><p className="text-xs text-muted">{a.body}</p></div>)}
          </Card>
          <Card>
            <h2 className="mb-3 font-display font-bold text-ink">Notifications</h2>
            {notices.length === 0 ? <p className="text-sm text-muted">No notifications yet.</p> : notices.slice(0, 3).map((n) => <div key={n.id} className="border-t border-line py-2 first:border-0"><p className="text-sm text-ink">{n.title}</p><p className="text-xs text-muted">{fmtDateTime(n.at)}</p></div>)}
          </Card>
          <Card>
            <h2 className="mb-2 font-display font-bold text-ink">Support requests</h2>
            <p className="text-sm text-muted">{requests.filter((r) => r.userId === me.id && r.status !== 'Resolved' && r.status !== 'Cancelled').length} open</p>
            <Link to="/app/care" className="mt-2 inline-block text-sm text-accent hover:underline">Open CampusCare</Link>
          </Card>
        </div>
      </div>
    </>
  )
}
