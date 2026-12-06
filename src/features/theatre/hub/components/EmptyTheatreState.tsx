
import { useNavigate } from 'react-router-dom'
import { Building2, Plus } from 'lucide-react'

export default function EmptyTheatreState() {
  const navigate = useNavigate()

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-5">
      <div className="pointer-events-auto max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/20 bg-cyan-400/5 shadow-[0_0_50px_rgba(34,211,238,0.08)]">
          <Building2 size={36} className="text-cyan-300" strokeWidth={1.3} />
        </div>

        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-cyan-300/80">
          CineBook Workspace
        </p>

        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          No theatres registered yet
        </h2>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-400">
          Start building your cinema network by registering your first
          theatre. Your cinema will appear here as an interactive 3D model.
        </p>

        <button
          type="button"
          onClick={() => navigate('/register-theatre')}
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#F50046] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(245,0,70,0.25)] transition hover:-translate-y-0.5 hover:bg-[#ff1b5c] hover:shadow-[0_10px_34px_rgba(245,0,70,0.38)]"
        >
          <Plus size={17} />
          Register Your First Theatre
        </button>
      </div>
    </div>
  )
}
