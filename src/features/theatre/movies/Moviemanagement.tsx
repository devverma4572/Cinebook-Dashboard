
import { useMemo, useState } from 'react'
import { ExternalLink } from 'lucide-react'



import {
  Search,
  X,
  Star,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import MovieCard, { type Movie } from './MovieCard'
import {
  searchTMDBMovies,
  type TMDBMovie,
} from '../../../services/tmdbService'


const initialMovies: Movie[] = [
  {
    id: 1,
    title: 'Dune: Part Two',
    year: 2024,
    genre: 'Sci-Fi · Adventure',
    duration: '2h 46m',
    language: 'English',
    certification: 'UA',
    rating: 8.8,
    showsToday: 6,
    status: 'Now showing',
    posterStyle: 'bg-gradient-to-br from-amber-950 via-orange-700 to-stone-950',
  },
  {
    id: 2,
    title: 'Interstellar',
    year: 2014,
    genre: 'Sci-Fi · Adventure',
    duration: '2h 49m',
    language: 'English',
    certification: 'UA',
    rating: 8.7,
    showsToday: 4,
    status: 'Now showing',
    posterStyle: 'bg-gradient-to-br from-slate-700 via-cyan-950 to-black',
  },
  {
    id: 3,
    title: 'The Batman',
    year: 2022,
    genre: 'Action · Crime',
    duration: '2h 56m',
    language: 'English',
    certification: 'UA',
    rating: 7.8,
    showsToday: 3,
    status: 'Now showing',
    posterStyle: 'bg-gradient-to-br from-red-950 via-rose-950 to-black',
  },
  {
    id: 4,
    title: 'Oppenheimer',
    year: 2023,
    genre: 'Drama · History',
    duration: '3h 00m',
    language: 'English',
    certification: 'A',
    rating: 8.3,
    showsToday: 0,
    status: 'Coming soon',
    posterStyle: 'bg-gradient-to-br from-orange-950 via-amber-900 to-black',
  },
]

type Tab = 'My catalogue' | 'Now showing' | 'Coming soon'
// TMDB search states

// ---------------------- TMDB Loading States ---------------------------------------




// ---------------------------------------------------------------------------------------------------

export default function MovieManagement() {
  
  
  const [movies] = useState<Movie[]>(initialMovies)
  const [activeTab, setActiveTab] = useState<Tab>('My catalogue')
  const [search, setSearch] = useState('')
  const [tmdbOpen, setTmdbOpen] = useState(false)
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null)


  const [tmdbResults, setTmdbResults] = useState<TMDBMovie[]>([])
const [tmdbLoading, setTmdbLoading] = useState(false)
const [tmdbQuery, setTmdbQuery] = useState('')
const [tmdbError, setTmdbError] = useState('')
const [tmdbPage, setTmdbPage] = useState(1)
const [tmdbTotalPages, setTmdbTotalPages] = useState(1)
const [tmdbHasSearched, setTmdbHasSearched] = useState(false)


const handleTMDBSearch = async (page = 1) => {
  if (!tmdbQuery.trim()) {
    setTmdbError('Please enter a movie title.')
    return
  }

  try {
    setTmdbLoading(true)
    setTmdbError('')
    setTmdbHasSearched(true)

    const response = await searchTMDBMovies(
      tmdbQuery,
      page
    )

    setTmdbResults(response.results)
    setTmdbPage(response.page)
    setTmdbTotalPages(response.total_pages)

  } catch (error) {
    console.error('TMDB search failed:', error)

    setTmdbResults([])
    setTmdbError(
      error instanceof Error
        ? error.message
        : 'Something went wrong while searching.'
    )
  } finally {
    setTmdbLoading(false)
  }
}

  const tabs: Tab[] = [
    'My catalogue',
    'Now showing',
    'Coming soon',
  ]

  const filteredMovies = useMemo(() => {
    return movies.filter(movie => {
      const matchesTab =
        activeTab === 'My catalogue' ||
        movie.status === activeTab

      const matchesSearch =
        movie.title.toLowerCase().includes(search.toLowerCase())

      return matchesTab && matchesSearch
    })
  }, [movies, activeTab, search])

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            Movie Management
          </h1>

          <p className="text-[11px] text-cine-muted mt-2">
            Your catalogue, ready for the big screen.
          </p>
        </div>

        <button
          onClick={() => {
            setTmdbOpen(true)
            setTmdbQuery('')
            setTmdbResults([])
            setTmdbError('')
            setTmdbHasSearched(false)
            setTmdbPage(1)
          }}
          className="bg-cine-primary hover:bg-[#d90040] rounded-lg px-5 py-2.5 text-[10px] font-semibold transition-colors"
        >
          Search TMDB
        </button>

      </div>

      {/* Tabs and search */}
      <div className="flex flex-wrap justify-between items-center gap-4">

        <div className="flex items-center gap-6 border-b border-cine-border">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-[10px] pb-3 transition-colors relative ${
                activeTab === tab
                  ? 'text-white font-semibold'
                  : 'text-cine-muted hover:text-white'
              }`}
            >
              {tab}
              {tab === 'My catalogue' && (
                <span className="ml-1.5 text-cine-muted">
                  ({movies.length})
                </span>
              )}

              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 w-full h-[2px] bg-cine-primary" />
              )}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-[240px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-cine-muted"
          />

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search your movies..."
            className="w-full bg-cine-card border border-cine-border rounded-lg pl-9 pr-3 py-2.5 text-[10px] outline-none focus:border-cine-primary placeholder:text-cine-muted"
          />
        </div>

      </div>

      {/* Movie grid */}
      {filteredMovies.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

          {filteredMovies.map(movie => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onManage={setSelectedMovie}
            />
          ))}

        </div>
      ) : (
        <div className="bg-cine-card border border-cine-border rounded-xl py-16 text-center">
          <Search size={24} className="mx-auto text-cine-muted mb-3" />
          <p className="text-sm font-medium">No movies found</p>
          <p className="text-[10px] text-cine-muted mt-2">
            Try changing your search or selected category.
          </p>
        </div>
      )}

      {/* TMDB modal */}
      
{/* TMDB Search Modal */}
{tmdbOpen && (
  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">

    <div className="bg-cine-card border border-cine-border rounded-xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">

      {/* Modal Header */}
      <div className="flex items-center justify-between p-5 border-b border-cine-border">

        <div>
          <h2 className="text-base font-semibold">
            Search TMDB
          </h2>

          <p className="text-[10px] text-cine-muted mt-1">
            Discover movies and add them to your theatre catalogue.
          </p>
        </div>

        <button
          onClick={() => {
            setTmdbOpen(false)
            setTmdbError('')
          }}
          aria-label="Close search"
          className="text-cine-muted hover:text-white"
        >
          <X size={18} />
        </button>

      </div>

      {/* Search Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleTMDBSearch(1)
        }}
        className="p-5 border-b border-cine-border"
      >
        <div className="flex gap-2">

          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-cine-muted"
            />

            <input
              autoFocus
              value={tmdbQuery}
              onChange={(e) => setTmdbQuery(e.target.value)}
              placeholder="Search movie title..."
              className="w-full bg-[#222229] border border-cine-border rounded-lg pl-10 pr-3 py-3 text-xs outline-none focus:border-cine-primary"
            />
          </div>

          <button
            type="submit"
            disabled={tmdbLoading || !tmdbQuery.trim()}
            className="bg-cine-primary hover:bg-[#d90040] disabled:opacity-50 px-5 rounded-lg text-xs font-semibold flex items-center gap-2"
          >
            {tmdbLoading ? (
              <LoaderCircle size={14} className="animate-spin" />
            ) : (
              <Search size={14} />
            )}

            Search
          </button>

        </div>
      </form>

      {/* Search Results */}
      <div className="flex-1 overflow-y-auto p-5">

        {/* Loading */}
        {tmdbLoading && (
          <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle
              size={28}
              className="animate-spin text-cine-primary"
            />

            <p className="text-xs text-cine-muted mt-4">
              Searching movies on TMDB...
            </p>
          </div>
        )}

        {/* Error */}
        {!tmdbLoading && tmdbError && (
          <div className="text-center py-12">
            <p className="text-sm text-red-400">
              {tmdbError}
            </p>

            <button
              onClick={() => handleTMDBSearch(1)}
              className="text-xs text-cine-primary mt-4"
            >
              Try again
            </button>
          </div>
        )}

        {/* Initial State */}
        {!tmdbLoading &&
          !tmdbError &&
          !tmdbHasSearched && (
            <div className="text-center py-16">
              <Search
                size={30}
                className="mx-auto text-cine-muted"
              />

              <p className="text-sm font-medium mt-4">
                Discover movies
              </p>

              <p className="text-[10px] text-cine-muted mt-2">
                Search for a movie to explore the TMDB catalogue.
              </p>
            </div>
          )}

        {/* Empty Results */}
        {!tmdbLoading &&
          !tmdbError &&
          tmdbHasSearched &&
          tmdbResults.length === 0 && (
            <div className="text-center py-16">
              <p className="text-sm font-medium">
                No movies found
              </p>

              <p className="text-[10px] text-cine-muted mt-2">
                Try another movie title.
              </p>
            </div>
          )}

        {/* Results Grid */}
        {!tmdbLoading &&
          tmdbResults.length > 0 && (
            <>
              <div className="flex justify-between items-center mb-4">
                <p className="text-[10px] text-cine-muted">
                  Found movies matching your search
                </p>

                <p className="text-[10px] text-cine-muted">
                  Page {tmdbPage} of {tmdbTotalPages}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">

                {tmdbResults.map((movie) => (
                  <div
                    key={movie.tmdb_id}
                    className="bg-[#202027] border border-cine-border rounded-lg overflow-hidden group"
                  >

                    {/* Poster */}
                    <div className="aspect-[2/3] bg-[#292930] relative overflow-hidden">

                      {movie.poster_url ? (
                        <img
                          src={movie.poster_url}
                          alt={movie.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-cine-muted text-xs">
                          No poster available
                        </div>
                      )}

                      {/* Rating */}
                      <div className="absolute top-2 right-2 bg-black/80 rounded-md px-2 py-1 flex items-center gap-1">
                        <Star
                          size={10}
                          fill="#e5bb65"
                          className="text-[#e5bb65]"
                        />

                        <span className="text-[9px] text-white">
                          {movie.rating?.toFixed(1) ?? 'N/A'}
                        </span>
                      </div>

                    </div>

                    {/* Movie Information */}
                    <div className="p-2.5">

                      <h3
                        className="text-[11px] font-semibold truncate"
                        title={movie.title}
                      >
                        {movie.title}
                      </h3>

                      <p className="text-[9px] text-cine-muted mt-1">
                        {movie.release_date
                          ? movie.release_date.substring(0, 4)
                          : 'Release date unavailable'}
                      </p>

                      <p className="text-[9px] text-cine-muted mt-1">
                        {movie.original_language?.toUpperCase() || 'N/A'}
                      </p>

                      <button
                        disabled
                        title="Movie import will be enabled in the next step"
                        className="w-full bg-[#303039] text-cine-muted rounded-md py-2 mt-3 text-[9px] cursor-not-allowed"
                      >
                        Import coming next
                      </button>

                    </div>
                  </div>
                ))}

              </div>

              {/* Pagination */}
              <div className="flex justify-center items-center gap-4 mt-7">

                <button
                  disabled={tmdbPage <= 1 || tmdbLoading}
                  onClick={() => handleTMDBSearch(tmdbPage - 1)}
                  className="p-2 bg-[#222229] border border-cine-border rounded-lg disabled:opacity-30"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} />
                </button>

                <span className="text-[10px] text-cine-muted">
                  Page {tmdbPage} / {tmdbTotalPages}
                </span>

                <button
                  disabled={tmdbPage >= tmdbTotalPages || tmdbLoading}
                  onClick={() => handleTMDBSearch(tmdbPage + 1)}
                  className="p-2 bg-[#222229] border border-cine-border rounded-lg disabled:opacity-30"
                  aria-label="Next page"
                >
                  <ChevronRight size={15} />
                </button>

              </div>
            </>
          )}

      </div>

      {/* Footer */}
      <div className="border-t border-cine-border p-3">
        <p className="text-[9px] text-cine-muted text-center">
          Movie metadata and artwork provided by TMDB.
        </p>
      </div>

    </div>
  </div>
)}


      {/* Manage movie modal */}
      {selectedMovie && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-cine-card border border-cine-border rounded-xl w-full max-w-md p-6">

            <div className="flex justify-between items-center">
              <h2 className="text-sm font-semibold">
                Manage movie
              </h2>

              <button onClick={() => setSelectedMovie(null)} aria-label="Close">
                <X size={18} className="text-cine-muted" />
              </button>
            </div>

            <h3 className="text-lg font-bold mt-6">
              {selectedMovie.title}
            </h3>

            <p className="text-[10px] text-cine-muted mt-2">
              {selectedMovie.year} · {selectedMovie.genre}
            </p>

            <div className="border-t border-cine-border my-5" />

            <div className="flex justify-between text-xs mb-4">
              <span className="text-cine-muted">Catalogue status</span>
              <span>{selectedMovie.status}</span>
            </div>

            <div className="flex justify-between text-xs mb-6">
              <span className="text-cine-muted">Shows today</span>
              <span>{selectedMovie.showsToday}</span>
            </div>

            <button
              onClick={() => setSelectedMovie(null)}
              className="w-full bg-[#222229] border border-cine-border rounded-lg py-3 text-xs"
            >
              Close
            </button>

          </div>
        </div>
      )}

      {/* Footer information */}
      <div className="bg-cine-card border border-cine-border rounded-xl p-4">
        <div className="flex items-center gap-2">
          <ExternalLink size={13} className="text-cine-muted" />
          <p className="text-[10px] font-medium">
            Movie details powered by TMDB
          </p>
        </div>

        <p className="text-[9px] text-cine-muted mt-2">
          Import cast, artwork and metadata. Set your own language, certificate and show availability.
        </p>
      </div>

    </div>
  )
}
