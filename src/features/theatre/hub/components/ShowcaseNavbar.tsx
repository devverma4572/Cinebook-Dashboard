
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  MapPin,
  Plus,
  Search,
  UserRound,
  LogOut
} from 'lucide-react'

import { useAuth } from '../../../../contexts/AuthContext'
import type { Theatre, TheatreProfile } from '../types'

interface ShowcaseNavbarProps {
  theatres: Theatre[]
  profile: TheatreProfile | null
  searchTerm: string
  onSearchChange: (value: string) => void
  selectedCity: string
  onCityChange: (city: string) => void
}

export default function ShowcaseNavbar({
  theatres,
  profile,
  searchTerm,
  onSearchChange,
  selectedCity,
  onCityChange,
}: ShowcaseNavbarProps) {
  const navigate = useNavigate()
  const { signOut, user } = useAuth()

  const [profileOpen, setProfileOpen] = useState(false)
  const [locationOpen, setLocationOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const profileRef = useRef<HTMLDivElement>(null)
  const locationRef = useRef<HTMLDivElement>(null)

  const cities = Array.from(
    new Set(theatres.map((theatre) => theatre.city?.trim()).filter(Boolean))
  ) as string[]

  const approvedCount = theatres.filter(
    (theatre) => theatre.approval_status === 'approved'
  ).length

  const initials = (profile?.full_name || user?.email || 'Owner')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node

      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false)
      }

      if (locationRef.current && !locationRef.current.contains(target)) {
        setLocationOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const handleLogout = async () => {
    setSigningOut(true)
    const { error } = await signOut()
    setSigningOut(false)

    if (error) {
      console.error('Logout failed:', error.message)
      return
    }

    navigate('/login', { replace: true })
  }

  return (
    <header className="absolute left-1/2 top-5 z-30 w-[calc(100%-2rem)] max-w-[1240px] -translate-x-1/2">
      <div className="flex min-h-[82px] items-center justify-between gap-4 rounded-full border border-white/10 bg-[#0B1220]/90 px-5 py-3 shadow-[0_16px_60px_rgba(0,0,0,0.38)] backdrop-blur-2xl lg:px-6">
        {/* Brand */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F50046] text-xl font-black text-white shadow-[0_6px_24px_rgba(245,0,70,0.28)]">
            C
          </div>

          <div className="text-[19px] font-bold tracking-tight text-white">
            Cine<span className="text-[#F50046]">Book</span>
          </div>

          <div className="ml-2 hidden border-l border-white/15 pl-4 text-[10px] font-semibold uppercase leading-4 tracking-wider text-slate-400 xl:block">
            CineBook
            <br />
            Workspace
          </div>
        </div>

        {/* Theatre count */}
        <div className="hidden items-center rounded-full border border-white/10 bg-[#151F30] p-1.5 md:flex">
          <div className="flex items-center gap-2 px-3">
            <span className="h-2 w-2 rounded-full bg-[#F50046] shadow-[0_0_10px_#F50046]" />
            <span className="text-xs font-semibold text-white">My Theatres</span>
          </div>
          <div className="rounded-full border border-[#F50046]/50 bg-[#F50046]/10 px-3 py-1.5 text-[11px] font-bold text-[#FF4B7B]">
            {approvedCount} Active
          </div>
        </div>

        {/* Location */}
        <div className="relative hidden lg:block" ref={locationRef}>
          <button
            type="button"
            onClick={() => setLocationOpen((open) => !open)}
            className="flex items-center gap-2 rounded-full px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5"
          >
            <MapPin size={15} className="text-slate-400" />
            <span className="max-w-[105px] truncate">
              {selectedCity === 'all' ? 'All Locations' : selectedCity}
            </span>
            <ChevronDown size={14} />
          </button>

          {locationOpen && (
            <div className="absolute right-0 top-12 z-40 min-w-[170px] overflow-hidden rounded-xl border border-white/10 bg-[#101A2A] p-1.5 shadow-2xl">
              <button
                type="button"
                onClick={() => {
                  onCityChange('all')
                  setLocationOpen(false)
                }}
                className="w-full rounded-lg px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10"
              >
                All Locations
              </button>

              {cities.map((city) => (
                <button
                  type="button"
                  key={city}
                  onClick={() => {
                    onCityChange(city)
                    setLocationOpen(false)
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-xs text-slate-300 hover:bg-white/10"
                >
                  {city}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search */}
        <div className="relative hidden min-w-0 max-w-[220px] flex-1 lg:block">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search theatres..."
            className="h-11 w-full rounded-full border border-white/10 bg-[#111B2A] pl-9 pr-3 text-xs text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50"
          />
        </div>

        {/* Add theatre */}
        <button
          type="button"
          onClick={() => navigate('/register-theatre')}
          className="flex shrink-0 items-center gap-2 rounded-full bg-[#F50046] px-4 py-3 text-xs font-bold text-white shadow-[0_7px_25px_rgba(245,0,70,0.24)] transition hover:-translate-y-0.5 hover:bg-[#ff245e]"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Add Theatre</span>
        </button>

        {/* Profile */}
        <div className="relative shrink-0" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            aria-label="Open profile menu"
            className="flex items-center gap-2"
          >
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="Profile"
                className="h-10 w-10 rounded-full border border-white/15 object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#1C2A3D] text-xs font-bold text-white">
                {initials}
              </span>
            )}
            <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-14 z-40 w-52 rounded-xl border border-white/10 bg-[#101A2A] p-2 shadow-2xl">
              <div className="border-b border-white/10 px-3 py-2">
                <p className="truncate text-xs font-semibold text-white">
                  {profile?.full_name || 'Theatre Owner'}
                </p>
                <p className="mt-1 truncate text-[10px] text-slate-400">
                  {user?.email}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false)
                  navigate('/account')
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <UserRound size={15} />
                My Profile
              </button>

              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={signingOut}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs text-rose-400 hover:bg-rose-500/10 disabled:opacity-50"
              >
                <LogOut size={15} />
                {signingOut ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Compact search for smaller screens */}
      <div className="mt-2 lg:hidden">
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search theatres..."
            className="h-10 w-full rounded-full border border-white/10 bg-[#0B1220]/90 pl-9 pr-4 text-xs text-white outline-none backdrop-blur-xl placeholder:text-slate-500 focus:border-cyan-400/50"
          />
        </div>
      </div>
    </header>
  )
}
