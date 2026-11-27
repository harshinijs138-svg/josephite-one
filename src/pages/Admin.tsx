import { useState, type FormEvent } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Check, Download, Trash2, UsersRound, X } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, Tabs, Textarea } from '../components/ui'
import { useStore } from '../context/AppContext'
import { downloadCsv, fmtDate, fmtDateTime } from '../utils'
import type { Role } from '../types'

const TABS = ['Overview', 'Users', 'Events', 'Clubs', 'Announcements', 'Verification', 'Reports'] as const
const COLORS = ['#4169E1', '#0EA5A4', '#F59E0B', '#64748B', '#10B981', '#3B82F6']
const axis = { fontSize: 11, fill: 'rgb(148 163 184)' }

export default function Admin() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview')
  const s = useStore()
  const { users, events, clubs, clubApps, registrations, passport, announcements, requests } = s
  const pending = passport.filter((p) => p.status === 'pending')
  const byCat = Object.entries(events.reduce<Record<string, number>>((a, e) => ({ ...a, [e.category]: (a[e.category] ?? 0) + s.registeredCount(e) }), {})).map(([name, value]) => ({ name, value }))
  const byStatus = ['Submitted', 'In review', 'In progress', 'Resolved', 'Cancelled'].map((name) => ({ name, value: requests.filter((r) => r.status === name).length }))
  const [ann, setAnn] = useState({ title: '', body: '', audience: 'Everyone' })
  const [annErr, setAnnErr] = useState<Record<string, string>>({})
  const [club, setClub] = useState({ name: '', category: '', description: '', meets: '' })
  const [clubErr, setClubErr] = useState<Record<string, string>>({})
  const postClub = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (club.name.trim().length < 3) n.name = 'Enter a club name (3+ characters).'
    if (!club.category.trim()) n.category = 'Enter a category.'
    if (club.description.trim().length < 10) n.description = 'Write at least 10 characters.'
    setClubErr(n)
    if (Object.keys(n).length) return
    s.addClub({ name: club.name.trim(), category: club.category.trim(), description: club.description.trim(), meets: club.meets.trim() }); setClub({ name: '', category: '', description: '', meets: '' })
  }
  const postAnn = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (ann.title.trim().length < 4) n.title = 'Enter a title (4+ characters).'
    if (ann.body.trim().length < 10) n.body = 'Write at least 10 characters.'
    setAnnErr(n)
    if (Object.keys(n).length) return
    s.addAnnouncement(ann); setAnn({ title: '', body: '', audience: 'Everyone' })
  }
  return (
    <>
      <PageHeader title="Admin dashboard" subtitle="Manage the platform. Figures reflect activity recorded in this browser." />
      <div className="mb-6"><Tabs tabs={TABS} value={tab} onChange={setTab} /></div>

      {tab === 'Overview' && (<>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[['Users', users.length], ['Events', events.length], ['Registrations', events.reduce((a, e) => a + s.registeredCount(e), 0)], ['Awaiting verification', pending.length]].map(([l, v]) => <Card key={l}><p className="text-sm text-muted">{l}</p><p className="font-display text-3xl font-extrabold text-ink">{v}</p></Card>)}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card><h2 className="mb-3 font-display font-bold text-ink">Registrations by category</h2>{byCat.every((c) => c.value === 0) ? <p className="text-sm text-muted">No registrations yet. They will be charted here as students register for events.</p> : <div className="h-60"><ResponsiveContainer width="100%" height="100%"><BarChart data={byCat}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgb(148 163 184 / 0.25)" /><XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} width={30} /><Tooltip cursor={{ fill: 'rgb(148 163 184 / 0.12)' }} /><Bar dataKey="value" fill="#4169E1" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>}</Card>
          <Card><h2 className="mb-3 font-display font-bold text-ink">Support requests by status</h2>{requests.length === 0 ? <p className="text-sm text-muted">No support requests yet.</p> : <div className="h-60"><ResponsiveContainer width="100%" height="100%"><BarChart data={byStatus}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgb(148 163 184 / 0.25)" /><XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} width={30} /><Tooltip cursor={{ fill: 'rgb(148 163 184 / 0.12)' }} /><Bar dataKey="value" fill="#0EA5A4" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>}</Card>
        </div>
      </>)}

      {tab === 'Users' && (
        <Card className="overflow-x-auto !p-0"><table className="w-full text-left text-sm"><thead className="border-b border-line text-muted"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3" /></tr></thead>
          <tbody>{users.map((u) => (
            <tr key={u.id} className="border-b border-line last:border-0"><td className="p-3 text-ink">{u.name}</td><td className="p-3 text-muted">{u.email}</td>
              <td className="p-3"><select aria-label={`Role for ${u.name}`} value={u.role} onChange={(e) => { s.updateUser(u.id, { role: e.target.value as Role }); s.toast('Role updated') }} className="rounded-md border border-line bg-bg px-2 py-1 text-ink"><option value="student">student</option><option value="organizer">organizer</option><option value="admin">admin</option></select></td>
              <td className="p-3">{u.suspended ? <Badge tone="red">Suspended</Badge> : <Badge tone="green">Active</Badge>}</td>
              <td className="p-3 text-right"><Button size="sm" variant="outline" disabled={u.id === s.user!.id} onClick={() => { s.updateUser(u.id, { suspended: !u.suspended }); s.toast(u.suspended ? 'User reactivated' : 'User suspended', 'info') }}>{u.suspended ? 'Reactivate' : 'Suspend'}</Button></td></tr>))}</tbody></table></Card>
      )}

      {tab === 'Events' && (events.length === 0 ? <EmptyState icon={Check} title="No events" text="Organizers can create events from their dashboard." /> : (
        <div className="space-y-3">{events.map((e) => (
          <Card key={e.id} className="flex flex-wrap items-center justify-between gap-3 !p-4"><div><p className="font-medium text-ink">{e.title}</p><p className="text-sm text-muted">{fmtDate(e.date)} · {e.organizerName} · {s.registeredCount(e)}/{e.capacity}</p></div>
            <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => { s.updateEvent(e.id, { status: e.status === 'published' ? 'pending' : 'published' }); s.toast(e.status === 'published' ? 'Event unpublished' : 'Event published', 'info') }}>{e.status === 'published' ? 'Unpublish' : 'Publish'}</Button>
              <Button size="sm" variant="ghost" aria-label={`Delete ${e.title}`} onClick={() => { if (window.confirm(`Delete "${e.title}"?`)) s.removeEvent(e.id) }}><Trash2 size={14} /></Button></div></Card>))}</div>))}

      {tab === 'Clubs' && (
        <div className="space-y-6">
          <Card><form onSubmit={postClub} className="space-y-4" noValidate><h2 className="font-display font-bold text-ink">Add a club</h2>
            <div className="grid gap-3 sm:grid-cols-2"><Input label="Club name" value={club.name} onChange={(e) => setClub({ ...club, name: e.target.value })} error={clubErr.name} /><Input label="Category" value={club.category} onChange={(e) => setClub({ ...club, category: e.target.value })} error={clubErr.category} hint="e.g. Technology, Arts, Sports" /></div>
            <Textarea label="Description" value={club.description} onChange={(e) => setClub({ ...club, description: e.target.value })} error={clubErr.description} />
            <Input label="Meeting schedule (optional)" value={club.meets} onChange={(e) => setClub({ ...club, meets: e.target.value })} />
            <Button type="submit" variant="accent">Add club</Button></form></Card>
          {clubs.length === 0 ? <EmptyState icon={UsersRound} title="No clubs yet" text="Clubs you add appear in ClubSphere for students to join." /> : clubs.map((c) => { const apps = clubApps.filter((a) => a.clubId === c.id); return (
            <Card key={c.id}>
              <div className="flex items-center justify-between gap-3"><div><p className="font-medium text-ink">{c.name}</p><p className="text-sm text-muted">{c.category} · {s.memberCount(c.id)} member(s) · {apps.filter((a) => a.status === 'pending').length} pending</p></div>
                <Button size="sm" variant="ghost" aria-label={`Remove ${c.name}`} onClick={() => { if (window.confirm(`Remove "${c.name}"?`)) s.removeClub(c.id) }}><Trash2 size={14} /></Button></div>
              {apps.length > 0 && <ul className="mt-3 divide-y divide-line">{apps.map((a) => (
                <li key={a.userId} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"><div><p className="text-ink">{users.find((u) => u.id === a.userId)?.name ?? 'Student'} <Badge tone={a.status === 'approved' ? 'green' : a.status === 'rejected' ? 'red' : 'amber'}>{a.status}</Badge></p><p className="text-xs text-muted">{a.reason}</p></div>
                  {a.status === 'pending' && <div className="flex gap-2"><Button size="sm" variant="accent" onClick={() => s.setClubAppStatus(a.userId, c.id, 'approved')}><Check size={14} />Approve</Button><Button size="sm" variant="outline" onClick={() => s.setClubAppStatus(a.userId, c.id, 'rejected')}><X size={14} />Reject</Button></div>}</li>))}</ul>}
            </Card>) })}
        </div>)}

      {tab === 'Announcements' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Card><form onSubmit={postAnn} className="space-y-4" noValidate><h2 className="font-display font-bold text-ink">New announcement</h2>
            <Input label="Title" value={ann.title} onChange={(e) => setAnn({ ...ann, title: e.target.value })} error={annErr.title} /><Textarea label="Message" value={ann.body} onChange={(e) => setAnn({ ...ann, body: e.target.value })} error={annErr.body} />
            <Select label="Audience" value={ann.audience} onChange={(e) => setAnn({ ...ann, audience: e.target.value })}><option>Everyone</option><option>Students</option><option>Organizers</option></Select><Button type="submit" variant="accent">Publish</Button></form></Card>
          <div className="space-y-3">{announcements.map((a) => <Card key={a.id} className="flex items-start justify-between gap-3 !p-4"><div><p className="font-medium text-ink">{a.title}</p><p className="text-sm text-muted">{a.body}</p><p className="mt-1 text-xs text-muted">{a.audience} · {fmtDateTime(a.at)}</p></div><Button size="sm" variant="ghost" aria-label="Delete announcement" onClick={() => s.removeAnnouncement(a.id)}><Trash2 size={14} /></Button></Card>)}</div>
        </div>)}

      {tab === 'Verification' && (pending.length === 0 ? <EmptyState icon={Check} title="Nothing to verify" text="Self-reported passport entries will appear here for review." /> : (
        <div className="space-y-3">{pending.map((p) => (
          <Card key={p.id} className="flex flex-wrap items-center justify-between gap-3 !p-4"><div><p className="flex items-center gap-2 font-medium text-ink">{p.title}<Badge tone="accent">{p.kind}</Badge></p><p className="text-sm text-muted">{users.find((u) => u.id === p.userId)?.name ?? 'Student'} · {p.org} · {fmtDate(p.date)}{p.note ? ` · ${p.note}` : ''}</p></div>
            <div className="flex gap-2"><Button size="sm" variant="accent" onClick={() => s.setPassportStatus(p.id, 'verified')}><Check size={14} />Verify</Button><Button size="sm" variant="outline" onClick={() => s.setPassportStatus(p.id, 'rejected')}><X size={14} />Reject</Button></div></Card>))}</div>))}

      {tab === 'Reports' && (<>
        <div className="mb-4 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => downloadCsv('events-report.csv', events.map((e) => ({ title: e.title, category: e.category, date: e.date, venue: e.venue, registered: s.registeredCount(e), capacity: e.capacity })))}><Download size={14} />Events CSV</Button>
          <Button variant="outline" size="sm" onClick={() => downloadCsv('users-report.csv', users.map((u) => ({ name: u.name, email: u.email, role: u.role, department: u.department })))}><Download size={14} />Users CSV</Button>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card><h2 className="mb-3 font-display font-bold text-ink">Users by role</h2><div className="h-60"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={(['student', 'organizer', 'admin'] as const).map((r) => ({ name: r, value: users.filter((u) => u.role === r).length }))} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>{COLORS.map((c) => <Cell key={c} fill={c} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></Card>
          <Card><h2 className="mb-3 font-display font-bold text-ink">Support requests</h2><p className="font-display text-3xl font-extrabold text-ink">{requests.length}</p><p className="text-sm text-muted">{requests.filter((r) => r.status === 'Resolved').length} resolved · {requests.filter((r) => r.status !== 'Resolved' && r.status !== 'Cancelled').length} open</p>
            <p className="mt-6 text-sm text-muted">Club applications: {clubApps.length} · Event registrations by users: {registrations.length}</p></Card>
        </div></>)}
    </>
  )
}
