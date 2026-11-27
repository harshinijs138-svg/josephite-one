import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarDays, Compass, HeartHandshake, Menu, Moon, Rocket, Sun, Trophy, UsersRound, X } from 'lucide-react'
import { Button, Badge, Logo } from '../components/ui'
import { useStore } from '../context/AppContext'

const FEATURES = [
  { icon: CalendarDays, name: 'EventFlow', text: 'Find workshops, seminars and fests, register in a tap, and keep your schedule in one place.' },
  { icon: UsersRound, name: 'ClubSphere', text: 'Browse student clubs by interest and send a membership application without chasing notice boards.' },
  { icon: Compass, name: 'Opportunity Radar', text: 'Internships, hackathons, competitions and scholarships, filterable and saveable.' },
  { icon: Rocket, name: 'Project Match', text: 'Post a project, list the skills you need, and meet teammates whose skills fit.' },
  { icon: Trophy, name: 'Josephite Passport', text: 'A timeline of what you have attended and built, with a clear line between self-reported and verified.' },
  { icon: HeartHandshake, name: 'CampusCare', text: 'Raise a support or facility request and follow its status to resolution.' },
]
const STEPS = [
  { t: 'Create your account', d: 'Sign up with your name and department, and choose your account type.' },
  { t: 'Add skills and interests', d: 'Your profile shapes the opportunities and projects suggested to you.' },
  { t: 'Join in', d: 'Register for events, apply to clubs and find teammates from one dashboard.' },
  { t: 'Build your record', d: 'Log achievements in your Passport. Organizers and admins can verify them.' },
]

export default function Landing() {
  const nav = useNavigate()
  const { resolvedDark, setTheme, user, events, registeredCount } = useStore()
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = events.filter((e) => e.status === 'published' && e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3)
  const [menu, setMenu] = useState(false)
  const go = (id: string) => { setMenu(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }
  const links = [['features', 'Features'], ['how', 'How it works']]
  return (
    <div>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
          <Link to="/"><Logo /></Link>
          <nav className="hidden items-center gap-6 md:flex" aria-label="Sections">
            {links.map(([id, l]) => <button key={id} onClick={() => go(id)} className="text-sm text-muted hover:text-ink">{l}</button>)}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setTheme(resolvedDark ? 'light' : 'dark')} aria-label="Toggle theme" className="rounded-lg p-2 text-ink hover:bg-ink/5">{resolvedDark ? <Sun size={18} /> : <Moon size={18} />}</button>
            {user ? <Button size="sm" onClick={() => nav('/app/dashboard')}>Open dashboard</Button> : (<>
              <Button size="sm" variant="ghost" className="hidden sm:inline-flex" onClick={() => nav('/login')}>Log in</Button>
              <Button size="sm" onClick={() => nav('/register')}>Sign up</Button></>)}
            <button className="rounded-lg p-2 md:hidden" aria-label="Menu" onClick={() => setMenu(!menu)}>{menu ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
        {menu && <div className="space-y-1 border-t border-line px-4 py-3 md:hidden">
          {links.map(([id, l]) => <button key={id} onClick={() => go(id)} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-ink/5">{l}</button>)}
          <button onClick={() => nav('/login')} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-ink/5">Log in</button>
        </div>}
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div>
          <Badge tone="accent">Independent student project · not an official university product</Badge>
          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">Connecting every student. Empowering every opportunity.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">JOSEPHITE ONE brings events, clubs, internships, project teams, achievements and student support into one calm workspace. A concept proposed for St. Joseph's University, Chennai.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={() => nav('/register')}>Create an account <ArrowRight size={16} /></Button>
            <Button variant="outline" onClick={() => nav('/login')}>Log in</Button>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-lift" aria-label="Upcoming events">
          <p className="mb-3 text-sm font-semibold text-ink">Upcoming events</p>
          {upcoming.length === 0 ? (
            <div className="flex flex-col items-center rounded-lg border border-dashed border-line px-4 py-12 text-center">
              <div className="mb-3 rounded-full bg-accent/10 p-3 text-accent"><CalendarDays size={22} /></div>
              <p className="text-sm font-medium text-ink">No events yet</p>
              <p className="mt-1 max-w-xs text-xs text-muted">Events created by organizers will appear here as soon as they are published.</p>
            </div>
          ) : upcoming.map((e) => (
            <div key={e.id} className="mb-2 flex items-center justify-between gap-3 rounded-lg bg-bg px-4 py-3">
              <div><p className="text-sm font-medium text-ink">{e.title}</p><p className="text-xs text-muted">{e.venue}</p></div>
              <span className="text-xs text-accent">{registeredCount(e)} / {e.capacity} registered</span>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
          <h2 className="max-w-2xl font-display text-3xl font-extrabold tracking-tight text-ink">Everything a student needs, without six different apps</h2>
          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, name, text }) => (
              <div key={name}><Icon className="text-accent" size={22} /><h3 className="mt-3 font-display font-bold text-ink">{name}</h3><p className="mt-1 text-sm text-muted">{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
        <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">How it works</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.t} className="border-t-2 border-accent pt-4"><span className="text-xs font-semibold text-accent">Step {i + 1}</span><h3 className="mt-1 font-display font-bold text-ink">{s.t}</h3><p className="mt-1 text-sm text-muted">{s.d}</p></li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-8">
        <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">See it for yourself</h2>
        <p className="mx-auto mt-2 max-w-lg text-muted">No setup needed. Create an account and start exploring. Your data is stored in this browser.</p>
        <div className="mt-6 flex justify-center gap-3"><Button onClick={() => nav('/register')}>Sign up</Button><Button variant="outline" onClick={() => nav('/login')}>Log in</Button></div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:px-8 md:flex-row md:justify-between">
          <Logo />
          <p className="max-w-xl">JOSEPHITE ONE is an independent, student-built concept. It is not affiliated with, endorsed by or integrated with St. Joseph's University. Accounts and data are stored only in your browser, and sign-in here is not secure authentication.</p>
        </div>
      </footer>
    </div>
  )
}
