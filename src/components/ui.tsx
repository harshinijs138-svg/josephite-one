import { AnimatePresence, motion } from 'framer-motion'
import { X, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '../utils'
import { useStore } from '../context/AppContext'

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'accent' | 'ghost' | 'outline' | 'danger'; size?: 'sm' | 'md' }
export function Button({ variant = 'primary', size = 'md', className, ...p }: BtnProps) {
  const v = {
    primary: 'bg-ink text-bg hover:opacity-90', accent: 'bg-accent text-white hover:brightness-110',
    ghost: 'text-ink hover:bg-ink/5', outline: 'border border-line text-ink hover:bg-ink/5', danger: 'bg-red-600 text-white hover:bg-red-700',
  }[variant]
  return <button {...p} className={cn('inline-flex items-center justify-center gap-2 rounded-lg font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50', size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2.5 text-sm', v, className)} />
}

export const Card = ({ className, children, onClick }: { className?: string; children: ReactNode; onClick?: () => void }) => (
  <div onClick={onClick} className={cn('rounded-xl border border-line bg-surface p-5 shadow-soft dark:bg-surface', className)}>{children}</div>
)

const tones = { neutral: 'bg-ink/5 text-muted', accent: 'bg-accent/10 text-accent', green: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-400', red: 'bg-red-500/10 text-red-600 dark:text-red-400' }
export const Badge = ({ tone = 'neutral', children }: { tone?: keyof typeof tones; children: ReactNode }) => (
  <span className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium', tones[tone])}>{children}</span>
)

interface FieldProps { label: string; error?: string; hint?: string }
const fieldCls = (err?: string) => cn('w-full rounded-lg border bg-bg px-3 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25', err ? 'border-red-500' : 'border-line')
const FieldShell = ({ label, error, hint, children }: FieldProps & { children: ReactNode }) => (
  <label className="block text-sm"><span className="mb-1.5 block font-medium text-ink">{label}</span>{children}
    {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    {error && <span role="alert" className="mt-1 block text-xs text-red-500">{error}</span>}
  </label>
)
export const Input = ({ label, error, hint, ...p }: FieldProps & InputHTMLAttributes<HTMLInputElement>) => <FieldShell label={label} error={error} hint={hint}><input {...p} className={fieldCls(error)} /></FieldShell>
export const Textarea = ({ label, error, hint, ...p }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) => <FieldShell label={label} error={error} hint={hint}><textarea rows={4} {...p} className={fieldCls(error)} /></FieldShell>
export const Select = ({ label, error, hint, children, ...p }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) => <FieldShell label={label} error={error} hint={hint}><select {...p} className={fieldCls(error)}>{children}</select></FieldShell>

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const fn = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-line bg-elevated p-6 shadow-lift sm:rounded-2xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
              <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted hover:bg-ink/5"><X size={18} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export const EmptyState = ({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) => (
  <div className="flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-12 text-center">
    <div className="mb-3 rounded-full bg-accent/10 p-3 text-accent"><Icon size={22} /></div>
    <h3 className="font-display font-bold text-ink">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
)

export const PageHeader = ({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1>{subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}</div>
    {action}
  </div>
)

export const Avatar = ({ name, size = 36 }: { name: string; size?: number }) => (
  <span style={{ width: size, height: size }} className="inline-flex shrink-0 items-center justify-center rounded-full bg-accent/15 font-display text-xs font-bold text-accent">
    {name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')}
  </span>
)

export const Chip = ({ children, onRemove }: { children: ReactNode; onRemove?: () => void }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-ink/5 px-2.5 py-1 text-xs text-ink">{children}
    {onRemove && <button onClick={onRemove} aria-label="Remove" className="text-muted hover:text-ink"><X size={12} /></button>}
  </span>
)

export const Tabs = <T extends string>({ tabs, value, onChange }: { tabs: readonly T[]; value: T; onChange: (t: T) => void }) => (
  <div className="flex gap-1 overflow-x-auto rounded-lg bg-ink/5 p-1" role="tablist">
    {tabs.map((t) => (
      <button key={t} role="tab" aria-selected={t === value} onClick={() => onChange(t)} className={cn('whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition', t === value ? 'bg-surface text-ink shadow-soft' : 'text-muted hover:text-ink')}>{t}</button>
    ))}
  </div>
)

export const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-lg bg-ink/10', className)} />

/** Short simulated loading state so pages show skeletons — replace with real loading when a backend exists. */
export function useFakeLoad(ms = 350) {
  const [ready, setReady] = useState(false)
  useEffect(() => { const t = setTimeout(() => setReady(true), ms); return () => clearTimeout(t) }, [ms])
  return ready
}

export function ToastHost() {
  const { toasts } = useStore()
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={cn('pointer-events-auto rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lift', t.tone === 'error' ? 'bg-red-600' : t.tone === 'info' ? 'bg-ink text-bg' : 'bg-emerald-600')}>{t.msg}</div>
      ))}
    </div>
  )
}

export const Logo = ({ className }: { className?: string }) => (
  <span className={cn('inline-flex items-center gap-2 font-display font-extrabold tracking-tight text-ink', className)}>
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="8" className="fill-ink" /><path d="M11 9h10v2.5h-3.8v9.2c0 2.6-1.6 4-4 4-1 0-1.9-.2-2.6-.6l.7-2.2c.4.2.9.3 1.3.3.9 0 1.5-.5 1.5-1.7V11.5H11z" className="fill-bg" /><circle cx="23" cy="9" r="2.4" fill="#4169E1" /></svg>
    JOSEPHITE ONE
  </span>
)
