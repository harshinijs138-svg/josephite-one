import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, CalendarDays, Compass, HeartHandshake, LayoutDashboard, LogOut, Menu, Moon, Rocket, Settings, ShieldCheck, Sun, Trophy, UsersRound, X, ClipboardList } from 'lucide-react'
import { useStore } from '../context/AppContext'
import { Avatar, Logo } from '../components/ui'
import { cn, fmtDateTime } from '../utils'

const NAV = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/events', label: 'EventFlow', icon: CalendarDays },
  { to: '/app/clubs', label: 'ClubSphere', icon: UsersRound },
  { to: '/app/opportunities', label: 'Opportunity Radar', icon: Compass },
  { to: '/app/projects', label: 'Project Match', icon: Rocket },
  { to: '/app/passport', label: 'Josephite Passport', icon: Trophy },
  { to: '/app/care', label: 'CampusCare', icon: HeartHandshake },
]

export default function AppLayout() {
  const { user, logout, setTheme, resolvedDark, notices, readNotices, markRead, markAllRead } = useStore()
  const [open, setOpen] = useState(false)
  const [bell, setBell] = useState(false)
  const nav = useNavigate()
  const { pathname } = useLocation()
  const bellRef = useRef<HTMLDivElement>(null)
  useEffect(() => { setOpen(false); setBell(false) }, [pathname])
  useEffect(() => {
    const fn = (e: MouseEvent) => { if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBell(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])
  if (!user) return null
  const items = [...NAV]
  if (user.role !== 'student') items.push({ to: '/app/organizer', label: 'Organizer', icon: ClipboardList })
  if (user.role === 'admin') items.push({ to: '/app/admin', label: 'Admin', icon: ShieldCheck })
  const unread = notices.filter((n) => !readNotices.includes(`${user.id}:${n.id}`))

  const sidebar = (
    <nav className="flex h-full flex-col gap-1 p-4" aria-label="Main">
      <div className="mb-6 px-2"><Logo /></div>
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition', isActive ? 'bg-ink text-bg' : 'text-muted hover:bg-ink/5 hover:text-ink')}>
          <Icon size={18} />{label}
        </NavLink>
      ))}
      <div className="mt-auto space-y-1 border-t border-line pt-4">
        <NavLink to="/app/profile" className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium', isActive ? 'bg-ink text-bg' : 'text-muted hover:bg-ink/5 hover:text-ink')}><Settings size={18} />Profile & settings</NavLink>
        <button onClick={() => { logout(); nav('/') }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-ink/5 hover:text-ink"><LogOut size={18} />Log out</button>
        <p className="px-3 pt-2 text-xs text-muted">Independent student project.</p>
      </div>
    </nav>
  )

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-surface lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} className="absolute inset-y-0 left-0 w-64 bg-surface shadow-lift">{sidebar}</motion.aside>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-bg/85 px-4 py-3 backdrop-blur sm:px-8">
          <button className="rounded-lg p-2 text-ink hover:bg-ink/5 lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
          <p className="hidden text-sm text-muted lg:block">Signed in as <span className="font-medium text-ink">{user.name}</span> · {user.role}</p>
          <div className="ml-auto flex items-center gap-1">
            <button onClick={() => setTheme(resolvedDark ? 'light' : 'dark')} aria-label="Toggle theme" className="rounded-lg p-2 text-ink hover:bg-ink/5">{resolvedDark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <div className="relative" ref={bellRef}>
              <button onClick={() => setBell(!bell)} aria-label="Notifications" className="relative rounded-lg p-2 text-ink hover:bg-ink/5">
                <Bell size={18} />{unread.length > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">{unread.length}</span>}
              </button>
              {bell && (
                <div className="absolute right-0 mt-2 w-80 max-w-[85vw] rounded-xl border border-line bg-elevated p-2 shadow-lift">
                  <div className="flex items-center justify-between px-2 py-1.5"><span className="text-sm font-semibold text-ink">Notifications</span><button onClick={markAllRead} className="text-xs text-accent hover:underline">Mark all read</button></div>
                  <ul className="max-h-72 overflow-y-auto">
                    {notices.slice(0, 5).map((n) => (
                      <li key={n.id}><button onClick={() => markRead(n.id)} className="w-full rounded-lg px-2 py-2 text-left hover:bg-ink/5">
                        <span className="flex items-center gap-2 text-sm font-medium text-ink">{!readNotices.includes(`${user.id}:${n.id}`) && <span className="h-2 w-2 rounded-full bg-accent" />}{n.title}</span>
                        <span className="block text-xs text-muted">{n.body} · {fmtDateTime(n.at)}</span></button></li>
                    ))}
                  </ul>
                  <button onClick={() => nav('/app/notifications')} className="mt-1 w-full rounded-lg px-2 py-2 text-center text-sm font-medium text-accent hover:bg-ink/5">View all</button>
                </div>
              )}
            </div>
            <button onClick={() => nav('/app/profile')} aria-label="Profile" className="ml-1"><Avatar name={user.name} /></button>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8"><Outlet /></main>
      </div>
    </div>
  )
}
