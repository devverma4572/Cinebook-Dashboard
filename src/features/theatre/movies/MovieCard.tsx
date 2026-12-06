
import { Star, Clock } from 'lucide-react'

export type Movie = {
  id: number
  title: string
  year: number
  genre: string
  duration: string
  language: string
  certification: string
  rating: number
  showsToday: number
  status: 'Now showing' | 'Coming soon'
  posterStyle: string
}

type MovieCardProps = {
  movie: Movie
  onManage: (movie: Movie) => void
}

export default function MovieCard({
  movie,
  onManage,
}: MovieCardProps) {
  return (
    <div className="bg-cine-card border border-cine-border rounded-xl p-2.5 hover:border-[#454550] transition-colors">

      {/* Poster */}
      <div
        className={`relative aspect-[3/4] rounded-lg overflow-hidden flex items-end p-4 ${movie.posterStyle}`}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/20" />

        <span className="absolute top-3 left-3 bg-[#15392f] text-[#53d9ac] text-[8px] px-2 py-1 rounded">
          {movie.status}
        </span>

        <div className="absolute top-3 right-3 bg-black/80 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
          <Star size={11} fill="#fff" />
          <span className="text-white text-xs font-semibold">
            {movie.rating}
          </span>
        </div>

        <div className="relative z-10">
          <p className="text-white/70 text-[9px] uppercase tracking-[0.2em]">
            CineBook Cinema
          </p>
          <h3 className="text-white text-lg font-extrabold leading-tight mt-1">
            {movie.title}
          </h3>
        </div>
      </div>

      {/* Movie information */}
      <div className="px-1 pt-3">

        <div className="flex justify-between items-start gap-2">
          <h3 className="text-[11px] font-semibold truncate">
            {movie.title}
          </h3>

          <div className="flex items-center gap-1 text-[#e5bb65] shrink-0">
            <Star size={9} fill="currentColor" />
            <span className="text-[9px]">{movie.rating}</span>
          </div>
        </div>

        <p className="text-[9px] text-cine-muted mt-2">
          {movie.year} · {movie.genre}
        </p>

        <div className="flex items-center gap-1.5 text-[9px] text-cine-muted mt-1">
          <Clock size={10} />
          {movie.duration} · {movie.language} · {movie.certification}
        </div>

        <div className="border-t border-cine-border mt-3 pt-3">
          <p className="text-[9px] text-cine-muted">
            {movie.showsToday} shows today
          </p>

          <button
            onClick={() => onManage(movie)}
            className="w-full bg-[#222229] hover:bg-[#303039] border border-cine-border rounded-lg py-2.5 mt-3 text-[9px] font-medium transition-colors"
          >
            Manage movie
          </button>
        </div>

      </div>
    </div>
  )
}
