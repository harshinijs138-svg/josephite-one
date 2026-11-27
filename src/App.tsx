import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect, type ReactNode } from 'react'
import { useStore } from './context/AppContext'
import type { Role } from './types'
import { ToastHost } from './components/ui'
import AppLayout from './layouts/AppLayout'
import Landing from './pages/Landing'
import { Forgot, Login, Register } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Events, { EventDetail } from './pages/Events'
import Clubs from './pages/Clubs'
import Opportunities from './pages/Opportunities'
import ProjectMatch from './pages/ProjectMatch'
import Passport from './pages/Passport'
import CampusCare from './pages/CampusCare'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import Admin from './pages/Admin'
import Organizer from './pages/Organizer'
import NotFound from './pages/NotFound'

function Guard({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user } = useStore()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/app/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<Forgot />} />
        <Route path="/app" element={<Guard><AppLayout /></Guard>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="clubs" element={<Clubs />} />
          <Route path="opportunities" element={<Opportunities />} />
          <Route path="projects" element={<ProjectMatch />} />
          <Route path="passport" element={<Passport />} />
          <Route path="care" element={<CampusCare />} />
          <Route path="profile" element={<Profile />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="organizer" element={<Guard roles={['organizer', 'admin']}><Organizer /></Guard>} />
          <Route path="admin" element={<Guard roles={['admin']}><Admin /></Guard>} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <ToastHost />
    </>
  )
}
