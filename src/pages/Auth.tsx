import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Input, Logo, Select } from '../components/ui'
import { useStore } from '../context/AppContext'
import { DEPARTMENTS } from '../data/options'
import { isEmail } from '../utils'
import type { Role } from '../types'

function Shell({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 block"><Logo /></Link>
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft sm:p-8">
          <h1 className="font-display text-2xl font-extrabold text-ink">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-muted">{sub}</p>
          {children}
        </div>
        <p className="mt-4 text-center text-xs text-muted">Sign-in is local to this browser. Passwords are not stored or checked, so don't reuse a real one.</p>
      </div>
    </div>
  )
}

export function Login() {
  const { login } = useStore()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState<{ email?: string; pw?: string; form?: string }>({})
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: typeof err = {}
    if (!isEmail(email)) n.email = 'Enter a valid email address.'
    if (pw.length < 8) n.pw = 'Use at least 8 characters.'
    if (!n.email && !n.pw) { const m = login(email); if (m) n.form = m; else return nav('/app/dashboard') }
    setErr(n)
  }
  return (
    <Shell title="Welcome back" sub="Log in to continue to your dashboard.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={err.email} autoComplete="email" />
        <Input label="Password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} error={err.pw} autoComplete="current-password" />
        {err.form && <p role="alert" className="text-sm text-red-500">{err.form}</p>}
        <div className="text-right"><Link to="/forgot-password" className="text-sm text-accent hover:underline">Forgot password?</Link></div>
        <Button type="submit" className="w-full">Log in</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">New here? <Link to="/register" className="font-medium text-accent hover:underline">Create an account</Link></p>
    </Shell>
  )
}

export function Register() {
  const { register } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', pw: '', department: DEPARTMENTS[0], year: 'Year 1', role: 'student' as Role })
  const [err, setErr] = useState<Record<string, string>>({})
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n: Record<string, string> = {}
    if (f.name.trim().length < 2) n.name = 'Enter your full name.'
    if (!isEmail(f.email)) n.email = 'Enter a valid email address.'
    if (f.pw.length < 8) n.pw = 'Use at least 8 characters.'
    if (!Object.keys(n).length) { const m = register(f); if (m) n.email = m; else return nav('/app/dashboard') }
    setErr(n)
  }
  return (
    <Shell title="Create your account" sub="Takes under a minute. We only ask for what the platform needs.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Full name" value={f.name} onChange={set('name')} error={err.name} autoComplete="name" />
        <Input label="Email" type="email" value={f.email} onChange={set('email')} error={err.email} autoComplete="email" />
        <Input label="Password" type="password" value={f.pw} onChange={set('pw')} error={err.pw} hint="Not stored or checked in this build." autoComplete="new-password" />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Department" value={f.department} onChange={set('department')}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</Select>
          <Select label="Year" value={f.year} onChange={set('year')}>{['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Postgraduate'].map((d) => <option key={d}>{d}</option>)}</Select>
        </div>
        <Select label="Account type" value={f.role} onChange={set('role')} hint="Roles are self-selected in this local build. A real backend must assign them."><option value="student">Student</option><option value="organizer">Organizer</option><option value="admin">Admin</option></Select>
        <Button type="submit" className="w-full">Create account</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">Already registered? <Link to="/login" className="font-medium text-accent hover:underline">Log in</Link></p>
    </Shell>
  )
}

export function Forgot() {
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent) => { e.preventDefault(); if (!isEmail(email)) return setErr('Enter a valid email address.'); setErr(''); setSent(true) }
  return (
    <Shell title="Reset your password" sub="Enter your email and we'll show what would happen in a live system.">
      {sent ? (
        <div className="space-y-4"><p className="rounded-lg bg-accent/10 p-4 text-sm text-ink">If an account exists for <b>{email}</b>, a reset link would be emailed. No email is sent from this build.</p><Link to="/login"><Button className="w-full">Back to log in</Button></Link></div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={err} />
          <Button type="submit" className="w-full">Send reset link</Button>
          <p className="text-center text-sm"><Link to="/login" className="text-accent hover:underline">Back to log in</Link></p>
        </form>
      )}
    </Shell>
  )
}
