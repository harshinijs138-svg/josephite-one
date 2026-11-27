import { Link } from 'react-router-dom'
import { Button } from '../components/ui'
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-6xl font-extrabold text-accent">404</p>
      <h1 className="font-display text-xl font-bold text-ink">This page doesn't exist</h1>
      <p className="text-sm text-muted">The link may be mistyped or the page may have moved.</p>
      <Link to="/"><Button>Go to home</Button></Link>
    </div>
  )
}
