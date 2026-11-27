import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocalStorage, clearAppStorage } from '../hooks/useLocalStorage'
import type { Announcement, CampusEvent, Club, ClubApplication, Notice, Opportunity, PassportEntry, Project, Registration, RequestStatus, Role, SupportRequest, Theme, User } from '../types'
import { uid } from '../utils'

type Tone = 'success' | 'error' | 'info'
interface Toast { id: string; msg: string; tone: Tone }

interface Store {
  user: User | null; users: User[]
  login: (email: string) => string | null
  register: (u: { name: string; email: string; department: string; year: string; role: Role }) => string | null
  logout: () => void
  updateUser: (id: string, patch: Partial<User>) => void
  theme: Theme; setTheme: (t: Theme) => void; resolvedDark: boolean
  toast: (msg: string, tone?: Tone) => void; toasts: Toast[]
  events: CampusEvent[]; addEvent: (e: Omit<CampusEvent, 'id'>) => void
  updateEvent: (id: string, patch: Partial<CampusEvent>) => void; removeEvent: (id: string) => void
  registrations: Registration[]; registeredCount: (ev: CampusEvent) => number
  register_event: (ev: CampusEvent) => void; cancelRegistration: (eventId: string) => void
  attendance: string[]; toggleAttendance: (key: string) => void
  clubs: Club[]; addClub: (c: Omit<Club, 'id'>) => void; removeClub: (id: string) => void
  clubApps: ClubApplication[]; applyClub: (clubId: string, reason: string) => void; withdrawClub: (clubId: string) => void
  setClubAppStatus: (userId: string, clubId: string, status: ClubApplication['status']) => void; memberCount: (clubId: string) => number
  opportunities: Opportunity[]; addOpportunity: (o: Omit<Opportunity, 'id' | 'postedBy'>) => void; removeOpportunity: (id: string) => void
  savedOpps: string[]; appliedOpps: string[]; toggleSaved: (id: string) => void; markApplied: (id: string) => void
  projects: Project[]; addProject: (p: Omit<Project, 'id' | 'ownerId' | 'ownerName'>) => void
  joinRequests: string[]; requestJoin: (projectId: string) => void; invites: string[]; invite: (studentId: string) => void
  passport: PassportEntry[]; addPassport: (p: Omit<PassportEntry, 'id' | 'userId' | 'status'>) => void; setPassportStatus: (id: string, s: PassportEntry['status']) => void
  requests: SupportRequest[]; addRequest: (r: Omit<SupportRequest, 'id' | 'userId' | 'status' | 'at'>) => void; setRequestStatus: (id: string, s: RequestStatus) => void
  announcements: Announcement[]; addAnnouncement: (a: Omit<Announcement, 'id' | 'at'>) => void; removeAnnouncement: (id: string) => void
  notices: Notice[]; readNotices: string[]; markRead: (id: string) => void; markAllRead: () => void
  resetData: () => void
}

const Ctx = createContext<Store | null>(null)
export const useStore = () => { const c = useContext(Ctx); if (!c) throw new Error('useStore outside provider'); return c }

export function AppProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useLocalStorage<User[]>('users', [])
  const [sessionId, setSessionId] = useLocalStorage<string | null>('session', null)
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'system')
  const [events, setEvents] = useLocalStorage<CampusEvent[]>('events', [])
  const [registrations, setRegs] = useLocalStorage<Registration[]>('registrations', [])
  const [attendance, setAttendance] = useLocalStorage<string[]>('attendance', [])
  const [clubs, setClubs] = useLocalStorage<Club[]>('clubs', [])
  const [clubApps, setClubApps] = useLocalStorage<ClubApplication[]>('clubApps', [])
  const [opportunities, setOpps] = useLocalStorage<Opportunity[]>('opportunities', [])
  const [savedOpps, setSaved] = useLocalStorage<string[]>('savedOpps', [])
  const [appliedOpps, setApplied] = useLocalStorage<string[]>('appliedOpps', [])
  const [projects, setProjects] = useLocalStorage<Project[]>('projects', [])
  const [joinRequests, setJoin] = useLocalStorage<string[]>('joinRequests', [])
  const [invites, setInvites] = useLocalStorage<string[]>('invites', [])
  const [passport, setPassport] = useLocalStorage<PassportEntry[]>('passport', [])
  const [requests, setRequests] = useLocalStorage<SupportRequest[]>('requests', [])
  const [announcements, setAnnouncements] = useLocalStorage<Announcement[]>('announcements', [])
  const [notices, setNotices] = useLocalStorage<Notice[]>('notices', [])
  const [readNotices, setRead] = useLocalStorage<string[]>('readNotices', [])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  const user = useMemo(() => users.find((u) => u.id === sessionId && !u.suspended) ?? null, [users, sessionId])
  const resolvedDark = theme === 'dark' || (theme === 'system' && systemDark)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const fn = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  useEffect(() => { document.documentElement.classList.toggle('dark', resolvedDark) }, [resolvedDark])

  const toast = useCallback((msg: string, tone: Tone = 'success') => {
    const id = uid('t')
    setToasts((t) => [...t, { id, msg, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }, [])

  const notify = (userId: string, title: string, body: string) =>
    setNotices((n) => [{ id: uid('n'), userId, title, body, at: new Date().toISOString() }, ...n])

  const uidNow = user?.id ?? ''
  const myNotices = useMemo(() => notices.filter((n) => n.userId === uidNow), [notices, uidNow])
  const confirmedCount = (eventId: string) => registrations.filter((r) => r.eventId === eventId && r.status === 'confirmed').length

  const s: Store = {
    user, users,
    login: (email) => {
      const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
      if (!u) return 'No account found for that email. Create an account first.'
      if (u.suspended) return 'This account has been suspended by an admin.'
      setSessionId(u.id); return null
    },
    register: ({ name, email, department, year, role }) => {
      if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) return 'An account with this email already exists.'
      const u: User = { id: uid('usr'), name: name.trim(), email: email.trim(), role, department, year, bio: '', skills: [], interests: [], prefs: { email: true, events: true, opportunities: true, announcements: true } }
      setUsers((all) => [...all, u]); setSessionId(u.id); return null
    },
    logout: () => setSessionId(null),
    updateUser: (id, patch) => setUsers((all) => all.map((u) => (u.id === id ? { ...u, ...patch } : u))),
    theme, setTheme, resolvedDark, toast, toasts,
    events, addEvent: (e) => { setEvents((all) => [{ ...e, id: uid('ev') }, ...all]); toast('Event created') },
    updateEvent: (id, patch) => setEvents((all) => all.map((e) => (e.id === id ? { ...e, ...patch } : e))),
    removeEvent: (id) => { setEvents((all) => all.filter((e) => e.id !== id)); setRegs((r) => r.filter((x) => x.eventId !== id)) },
    registrations,
    registeredCount: (ev) => confirmedCount(ev.id),
    register_event: (ev) => {
      if (!user || registrations.some((r) => r.userId === user.id && r.eventId === ev.id)) return
      const full = confirmedCount(ev.id) >= ev.capacity
      setRegs((r) => [...r, { userId: user.id, eventId: ev.id, status: full ? 'waitlist' : 'confirmed', at: new Date().toISOString() }])
      notify(user.id, full ? 'Added to waitlist' : 'Registration confirmed', ev.title)
      toast(full ? 'Event is full — you are on the waitlist' : 'You are registered', full ? 'info' : 'success')
    },
    cancelRegistration: (eventId) => { if (!user) return; setRegs((r) => r.filter((x) => !(x.userId === user.id && x.eventId === eventId))); toast('Registration cancelled', 'info') },
    attendance, toggleAttendance: (k) => setAttendance((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k])),
    clubs, addClub: (c) => { setClubs((all) => [...all, { ...c, id: uid('club') }]); toast('Club added') },
    removeClub: (id) => { setClubs((all) => all.filter((c) => c.id !== id)); setClubApps((a) => a.filter((x) => x.clubId !== id)); toast('Club removed', 'info') },
    clubApps,
    applyClub: (clubId, reason) => { if (!user) return; setClubApps((a) => [...a.filter((x) => !(x.userId === user.id && x.clubId === clubId)), { userId: user.id, clubId, reason, status: 'pending', at: new Date().toISOString() }]); toast('Membership application sent') },
    withdrawClub: (clubId) => { if (!user) return; setClubApps((a) => a.filter((x) => !(x.userId === user.id && x.clubId === clubId))); toast('Application withdrawn', 'info') },
    setClubAppStatus: (userId, clubId, status) => {
      setClubApps((a) => a.map((x) => (x.userId === userId && x.clubId === clubId ? { ...x, status } : x)))
      const club = clubs.find((c) => c.id === clubId)
      if (club) notify(userId, `Club application ${status}`, club.name)
      toast(`Application ${status}`)
    },
    memberCount: (clubId) => clubApps.filter((a) => a.clubId === clubId && a.status === 'approved').length,
    opportunities, addOpportunity: (o) => { if (!user) return; setOpps((all) => [{ ...o, id: uid('opp'), postedBy: user.id }, ...all]); toast('Opportunity posted') },
    removeOpportunity: (id) => { setOpps((all) => all.filter((o) => o.id !== id)); toast('Opportunity removed', 'info') },
    savedOpps, appliedOpps,
    toggleSaved: (id) => { const k = `${uidNow}:${id}`; setSaved((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k])) },
    markApplied: (id) => { const k = `${uidNow}:${id}`; setApplied((a) => (a.includes(k) ? a : [...a, k])); toast('Marked as applied (tracked in this browser only)', 'info') },
    projects, addProject: (p) => { if (!user) return; setProjects((all) => [{ ...p, id: uid('p'), ownerId: user.id, ownerName: user.name }, ...all]); toast('Project listed') },
    joinRequests, requestJoin: (pid) => { const k = `${uidNow}:${pid}`; setJoin((a) => (a.includes(k) ? a : [...a, k])); toast('Join request sent') },
    invites, invite: (sid) => { const k = `${uidNow}:${sid}`; setInvites((a) => (a.includes(k) ? a : [...a, k])); toast('Invitation sent') },
    passport, addPassport: (p) => { if (!user) return; setPassport((a) => [{ ...p, id: uid('pp'), userId: user.id, status: 'pending' }, ...a]); toast('Entry added — awaiting verification') },
    setPassportStatus: (id, st) => { const e = passport.find((x) => x.id === id); setPassport((a) => a.map((x) => (x.id === id ? { ...x, status: st } : x))); if (e) notify(e.userId, `Passport entry ${st}`, e.title); toast(`Entry ${st}`) },
    requests, addRequest: (r) => { if (!user) return; setRequests((a) => [{ ...r, id: uid('req'), userId: user.id, status: 'Submitted', at: new Date().toISOString() }, ...a]); notify(user.id, 'Support request submitted', r.subject); toast('Request submitted') },
    setRequestStatus: (id, st) => {
      const r = requests.find((x) => x.id === id)
      setRequests((a) => a.map((x) => (x.id === id ? { ...x, status: st } : x)))
      if (r && user && r.userId !== user.id) notify(r.userId, `Support request: ${st}`, r.subject)
    },
    announcements, addAnnouncement: (a) => { setAnnouncements((l) => [{ ...a, id: uid('an'), at: new Date().toISOString() }, ...l]); toast('Announcement published') },
    removeAnnouncement: (id) => setAnnouncements((l) => l.filter((x) => x.id !== id)),
    notices: myNotices, readNotices,
    markRead: (id) => setRead((r) => (r.includes(`${uidNow}:${id}`) ? r : [...r, `${uidNow}:${id}`])),
    markAllRead: () => setRead((r) => [...new Set([...r, ...myNotices.map((n) => `${uidNow}:${n.id}`)])]),
    resetData: () => { clearAppStorage(); window.location.href = '/' },
  }
  return <Ctx.Provider value={s}>{children}</Ctx.Provider>
}
