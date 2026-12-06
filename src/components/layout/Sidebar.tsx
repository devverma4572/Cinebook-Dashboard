
import {
  LayoutDashboard,
  Building2,
  Film,
  Monitor,
  CalendarDays,
  Ticket,
  QrCode,
  ChartNoAxesColumn,
  Settings,
  ExternalLink,
  UserRound,
} from 'lucide-react'

import { NavLink, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabaseClient'

const navigation = [
  { name: 'Overview', path: '/', icon: LayoutDashboard },
  { name: 'Theatre Profile', path: '/profile', icon: Building2 },
  { name: 'Movie Management', path: '/movies', icon: Film },
  { name: 'Screens & Seat Layout', path: '/screens', icon: Monitor },
  { name: 'Shows & Scheduling', path: '/shows', icon: CalendarDays },
  { name: 'Bookings', path: '/bookings', icon: Ticket },
  { name: 'QR Ticket Verification', path: '/verification', icon: QrCode },
  { name: 'Reports', path: '/reports', icon: ChartNoAxesColumn },
  { name: 'Settings', path: '/settings', icon: Settings },
]

export default function Sidebar() {
  const { user } = useAuth()
  const [fullName, setFullName] = useState('Loading profile...')

  useEffect(() => {
    if (!user) return

    let active = true

    const fetchProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle()

      if (active) {
        setFullName(
          data?.full_name ||
          user.user_metadata?.full_name ||
          user.email ||
          'CineBook User'
        )
      }
    }

    fetchProfile()

    return () => {
      active = false
    }
  }, [user])

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <aside className="w-[250px] min-h-screen bg-cine-sidebar border-r border-cine-border flex flex-col shrink-0">

      {/* Branding */}
      <div className="px-7 pt-7 pb-8">
        <h1 className="text-[28px] font-extrabold tracking-tight">
          cine<span className="text-cine-primary">.</span>
        </h1>

        <p className="text-[9px] text-cine-muted tracking-wide mt-1">
          CINEBOOK WORKSPACE
        </p>

        <div className="mt-7 bg-cine-card-hover rounded-lg px-3 py-3 text-xs font-medium">
          Theatre Manager
        </div>
      </div>

      {/* Navigation */}
      <div className="px-4">
        <p className="text-[9px] text-cine-muted uppercase tracking-wider px-3 mb-3">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[12px] transition-colors ${
                    isActive
                      ? 'bg-[#35151F] text-white'
                      : 'text-cine-muted hover:bg-cine-card-hover hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-[3px] bg-cine-primary rounded-r-full" />
                    )}

                    <Icon size={16} strokeWidth={1.7} />
                    <span>{item.name}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Bottom section */}
      <div className="mt-auto p-4 space-y-5">

        <div className="px-3">
          <h3 className="text-xs font-semibold mb-2">
            Need a hand?
          </h3>

          <button className="text-[10px] text-cine-muted hover:text-white flex items-center gap-1">
            Visit the support centre
            <ExternalLink size={11} />
          </button>
        </div>

        {/* Clickable user profile */}
        <Link
          to="/account"
          className="bg-cine-card border border-cine-border hover:border-[#F50046] rounded-xl p-3 flex items-center gap-3 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-[#30303A] flex items-center justify-center text-xs font-semibold">
            {initials || <UserRound size={16} />}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium truncate text-white">
              {fullName}
            </p>
            <p className="text-[10px] text-cine-muted">
              My Account
            </p>
          </div>

          <UserRound size={14} className="text-cine-muted" />
        </Link>

      </div>
    </aside>
  )
}
