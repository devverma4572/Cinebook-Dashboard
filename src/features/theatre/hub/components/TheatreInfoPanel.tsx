
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bookmark,
  MapPin,
  LayoutGrid,
  Clock3,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react'
import type { Theatre } from '../types'

interface TheatreInfoPanelProps {
  theatre: Theatre | null
}

const STATUS = {
  approved: {
    label: 'Approved by Super Admin',
    className: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-400',
    icon: CheckCircle2,
  },
  pending: {
    label: 'Under Review',
    className: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    icon: Clock,
  },
  rejected: {
    label: 'Application Rejected',
    className: 'border-rose-400/30 bg-rose-400/10 text-rose-400',
    icon: XCircle,
  },
}

export default function TheatreInfoPanel({
  theatre,
}: TheatreInfoPanelProps) {
  const navigate = useNavigate()
  const [bookmarked, setBookmarked] = useState(false)

  if (!theatre) return null

  const status = STATUS[theatre.approval_status]
  const StatusIcon = status.icon
  const isApproved = theatre.approval_status === 'approved'

  const address = [
    theatre.address,
    theatre.locality,
    theatre.city,
  ].filter(Boolean).join(', ')

  const handleNavigate = (path: string) => {
    if (!isApproved) return

    navigate(path, {
      state: {
        theatreId: theatre.id,
        theatreName: theatre.name,
      },
    })
  }

  return (
    <section className="absolute bottom-5 left-5 z-20 w-[calc(100%-2.5rem)] max-w-[410px] rounded-[26px] border border-white/10 bg-[#0B1320]/95 p-5 shadow-[0_18px_70px_rgba(0,0,0,0.48)] backdrop-blur-2xl">
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${status.className}`}
        >
          <StatusIcon size={12} />
          {status.label}
        </span>

        <button
          type="button"
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark theatre'}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark theatre'}
          onClick={() => setBookmarked((value) => !value)}
          className={`rounded-full border p-2 transition ${
            bookmarked
              ? 'border-[#F50046]/40 bg-[#F50046]/10 text-[#FF4B7B]'
              : 'border-white/10 bg-[#172235] text-slate-400 hover:text-white'
          }`}
        >
          <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <h2 className="mt-3 truncate text-lg font-bold tracking-tight text-white">
        {theatre.name}
      </h2>

      <div className="mt-1 flex items-start gap-2 text-xs leading-5 text-slate-400">
        <MapPin size={14} className="mt-0.5 shrink-0" />
        <span>{address || 'Address not provided'}</span>
      </div>

      <div className="my-4 h-px bg-white/10" />

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-white/5 bg-[#111C2C] p-3">
          <p className="text-[10px] text-slate-400">Theatre Code</p>
          <p className="mt-1 truncate text-sm font-semibold text-white">
            {theatre.theatre_code}
          </p>
        </div>

        <div className="rounded-2xl border border-white/5 bg-[#111C2C] p-3">
          <p className="text-[10px] text-slate-400">Location</p>
          <p className="mt-1 truncate text-sm font-semibold text-white">
            {theatre.city || theatre.locality || 'Not provided'}
          </p>
        </div>
      </div>

      {theatre.amenities && theatre.amenities.length > 0 && (
        <div className="mt-3">
          <p className="mb-2 text-[10px] text-slate-400">Amenities</p>
          <div className="flex flex-wrap gap-1.5">
            {theatre.amenities.slice(0, 5).map((amenity) => (
              <span
                key={amenity}
                className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-slate-300"
              >
                {amenity}
              </span>
            ))}
            {theatre.amenities.length > 5 && (
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-slate-400">
                +{theatre.amenities.length - 5}
              </span>
            )}
          </div>
        </div>
      )}

      {theatre.approval_status === 'rejected' && theatre.rejection_reason && (
        <div className="mt-3 rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
          <p className="text-[10px] font-semibold text-rose-300">
            Rejection reason
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-300">
            {theatre.rejection_reason}
          </p>
        </div>
      )}

      {!isApproved && (
        <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs leading-5 text-slate-400">
          {theatre.approval_status === 'pending'
            ? 'Your theatre is awaiting Super Admin approval. Management tools will become available once it is approved.'
            : 'This theatre is not approved. Please review the rejection reason or contact CineBook support.'}
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={!isApproved}
          onClick={() => handleNavigate('/dashboard')}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#F50046] px-3 py-3 text-[11px] font-bold text-white transition hover:bg-[#ff245e] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          <LayoutGrid size={14} />
          Dashboard
        </button>

        <button
          type="button"
          disabled={!isApproved}
          onClick={() => handleNavigate('/shows')}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#192638] px-3 py-3 text-[11px] font-bold text-white transition hover:bg-[#24354D] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          <Clock3 size={14} />
          View Showtimes
        </button>
      </div>
    </section>
  )
}
