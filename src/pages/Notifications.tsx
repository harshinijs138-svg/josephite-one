import { Bell } from 'lucide-react'
import { Button, Card, EmptyState, PageHeader } from '../components/ui'
import { useStore } from '../context/AppContext'
import { fmtDateTime } from '../utils'

export default function Notifications() {
  const { user, notices, readNotices, markRead, markAllRead, announcements } = useStore()
  if (!user) return null
  return (
    <>
      <PageHeader title="Notifications" subtitle="Activity from your registrations, requests and announcements." action={<Button variant="outline" size="sm" onClick={markAllRead}>Mark all read</Button>} />
      {notices.length === 0 ? <EmptyState icon={Bell} title="You're all caught up" text="New notifications will appear here." /> : (
        <div className="space-y-2">
          {notices.map((n) => { const unread = !readNotices.includes(`${user.id}:${n.id}`); return (
            <Card key={n.id} className="flex items-start justify-between gap-3 !p-4">
              <div><p className="flex items-center gap-2 text-sm font-semibold text-ink">{unread && <span className="h-2 w-2 rounded-full bg-accent" />}{n.title}</p><p className="text-sm text-muted">{n.body}</p><p className="mt-1 text-xs text-muted">{fmtDateTime(n.at)}</p></div>
              {unread && <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>Mark read</Button>}
            </Card>) })}
        </div>
      )}
      <h2 className="mb-3 mt-10 font-display text-lg font-bold text-ink">Campus announcements</h2>
      <div className="space-y-2">{announcements.map((a) => <Card key={a.id} className="!p-4"><p className="text-sm font-semibold text-ink">{a.title}</p><p className="text-sm text-muted">{a.body}</p><p className="mt-1 text-xs text-muted">{a.audience} · {fmtDateTime(a.at)}</p></Card>)}</div>
    </>
  )
}
