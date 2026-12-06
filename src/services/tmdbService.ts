
import { supabase } from '../lib/supabaseClient'

export interface TMDBMovie {
  tmdb_id: number
  title: string
  original_title: string
  overview: string
  poster_path: string | null
  poster_url: string | null
  backdrop_path: string | null
  release_date: string
  rating: number
  vote_count: number
  original_language: string
  genre_ids: number[]
  popularity: number
}

interface TMDBSearchResponse {
  success: boolean
  page: number
  total_pages: number
  total_results: number
  results: TMDBMovie[]
}

export async function searchTMDBMovies(
  query: string,
  page = 1
): Promise<TMDBSearchResponse> {

  if (!query.trim()) {
    throw new Error('Please enter a movie name')
  }

  const { data, error } = await supabase.functions.invoke(
    'tmdb-search',
    {
      body: {
        query: query.trim(),
        page,
      },
    }
  )

  if (error) {
    console.error('TMDB search error:', error)
    throw new Error(error.message || 'Unable to search movies')
  }

  if (!data?.success) {
    throw new Error(data?.error || 'TMDB search failed')
  }

  return data as TMDBSearchResponse
}
