import { useState, type FormEvent } from 'react'
import { CalendarPlus, Pencil, Trash2, Users } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, Modal, PageHeader, Select, Textarea } from '../components/ui'
import { useStore } from '../context/AppContext'
import { fmtDate } from '../utils'
import type { CampusEvent, EventCategory } from '../types'

const CATS: EventCategory[] = ['Workshop', 'Seminar', 'Cultural', 'Sports', 'Tech', 'Career']
const blank = { title: '', category: 'Workshop' as EventCategory, date: '', time: '10:00', venue: '', capacity: '50', description: '' }

export default function Organizer() {
  const { user, events, addEvent, updateEvent, removeEvent, registrations, users, registeredCount, attendance, toggleAttendance, toast } = useStore()
  const me = user!
  const [form, setForm] = useState<{ open: boolean; id?: string }>({ open: false })
  const [f, setF] = useState(blank)
  const [err, setErr] = useState<Record<string, string>>({})
  const [att, setAtt] = useState<CampusEvent | null>(null)
  const mine = events.filter((e) => me.role === 'admin' || e.organizerId === me.id)
  const openForm = (e?: CampusEvent) => {
    setErr({}); setF(e ? { title: e.title, category: e.category, date: e.date, time: e.time, venue: e.venue, capacity: String(e.capacity), description: e.description } : blank); setForm({ open: true, id: e?.id })
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (f.title.trim().length < 4) n.title = 'Enter an event title (4+ characters).'
    if (!f.date) n.date = 'Choose a date.'
    if (!f.venue.trim()) n.venue = 'Enter a venue.'
    if (!(Number(f.capacity) >= 1)) n.capacity = 'Capacity must be at least 1.'
    if (f.description.trim().length < 20) n.description = 'Describe the event in at least 20 characters.'
    setErr(n)
    if (Object.keys(n).length) return
    const data = { title: f.title.trim(), category: f.category, date: f.date, time: f.time, venue: f.venue.trim(), capacity: Number(f.capacity), description: f.description.trim() }
    if (form.id) { updateEvent(form.id, data); toast('Event updated') } else addEvent({ ...data, organizerId: me.id, organizerName: me.name, status: 'published' })
    setForm({ open: false })
  }
  const attendees = (ev: CampusEvent) => {
    const real = registrations.filter((r) => r.eventId === ev.id && r.status === 'confirmed').map((r) => ({ id: r.userId, name: users.find((u) => u.id === r.userId)?.name ?? 'Student' }))
    return real
  }
  return (
    <>
      <PageHeader title="Organizer dashboard" subtitle="Create and manage events, review registrations and mark attendance." action={<Button variant="accent" onClick={() => openForm()}><CalendarPlus size={16} />Create event</Button>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card><p className="text-sm text-muted">Your events</p><p className="font-display text-3xl font-extrabold text-ink">{mine.length}</p></Card>
        <Card><p className="text-sm text-muted">Total registrations</p><p className="font-display text-3xl font-extrabold text-ink">{mine.reduce((a, e) => a + registeredCount(e), 0)}</p></Card>
        <Card><p className="text-sm text-muted">Seats remaining</p><p className="font-display text-3xl font-extrabold text-ink">{mine.reduce((a, e) => a + Math.max(0, e.capacity - registeredCount(e)), 0)}</p></Card>
      </div>
      {mine.length === 0 ? <EmptyState icon={CalendarPlus} title="No events yet" text="Create your first event and it will appear in EventFlow." action={<Button onClick={() => openForm()}>Create event</Button>} /> : (
        <div className="space-y-3">
          {mine.map((e) => (
            <Card key={e.id} className="flex flex-wrap items-center justify-between gap-3 !p-4">
              <div><p className="flex flex-wrap items-center gap-2 font-medium text-ink">{e.title}<Badge tone="accent">{e.category}</Badge></p><p className="text-sm text-muted">{fmtDate(e.date)} · {e.time} · {e.venue} · {registeredCount(e)}/{e.capacity} registered</p></div>
              <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setAtt(e)}><Users size={14} />Attendance</Button><Button size="sm" variant="outline" onClick={() => openForm(e)}><Pencil size={14} />Edit</Button>
                <Button size="sm" variant="ghost" aria-label={`Delete ${e.title}`} onClick={() => { if (window.confirm(`Delete "${e.title}"?`)) { removeEvent(e.id); toast('Event deleted', 'info') } }}><Trash2 size={14} /></Button></div>
            </Card>))}
        </div>
      )}
      <Modal open={form.open} onClose={() => setForm({ open: false })} title={form.id ? 'Edit event' : 'Create event'}>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Input label="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} error={err.title} />
          <div className="grid grid-cols-2 gap-3"><Select label="Category" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as EventCategory })}>{CATS.map((c) => <option key={c}>{c}</option>)}</Select><Input label="Capacity" type="number" min={1} value={f.capacity} onChange={(e) => setF({ ...f, capacity: e.target.value })} error={err.capacity} /></div>
          <div className="grid grid-cols-2 gap-3"><Input label="Date" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} error={err.date} /><Input label="Time" type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></div>
          <Input label="Venue" value={f.venue} onChange={(e) => setF({ ...f, venue: e.target.value })} error={err.venue} />
          <Textarea label="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} error={err.description} />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setForm({ open: false })}>Cancel</Button><Button type="submit" variant="accent">{form.id ? 'Save changes' : 'Publish event'}</Button></div>
        </form>
      </Modal>
      <Modal open={!!att} onClose={() => setAtt(null)} title={att ? `Attendance: ${att.title}` : ''}>
        {att && (attendees(att).length === 0 ? <p className="text-sm text-muted">No confirmed registrations yet.</p> : (
          <ul className="divide-y divide-line">{attendees(att).map((a) => { const k = `${att.id}:${a.id}`; return (
            <li key={k}><label className="flex cursor-pointer items-center justify-between py-2.5 text-sm text-ink"><span>{a.name}</span><input type="checkbox" checked={attendance.includes(k)} onChange={() => toggleAttendance(k)} className="h-4 w-4 accent-[#4169E1]" aria-label={`Present: ${a.name}`} /></label></li>) })}</ul>))}
      </Modal>
    </>
  )
}
