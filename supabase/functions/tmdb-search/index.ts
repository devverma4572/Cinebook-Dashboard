
const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders,
    })
  }

  const jsonHeaders = {
    ...corsHeaders,
    'Content-Type': 'application/json',
  }

  // Allow POST requests only
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: jsonHeaders }
    )
  }

  try {
    // Retrieve TMDB token from Supabase secrets
    const tmdbToken = Deno.env.get('TMDB_ACCESS_TOKEN')

    if (!tmdbToken) {
      console.error('TMDB_ACCESS_TOKEN is missing')

      return new Response(
        JSON.stringify({ error: 'TMDB configuration is missing' }),
        { status: 500, headers: jsonHeaders }
      )
    }

    // Read request body
    const body = await req.json()
    const query = body.query
    const page = body.page ?? 1

    // Validate search query
    if (
      typeof query !== 'string' ||
      query.trim().length < 2 ||
      query.trim().length > 100
    ) {
      return new Response(
        JSON.stringify({
          error: 'Search query must contain between 2 and 100 characters',
        }),
        { status: 400, headers: jsonHeaders }
      )
    }

    // Validate page number
    if (
      !Number.isInteger(page) ||
      page < 1 ||
      page > 500
    ) {
      return new Response(
        JSON.stringify({ error: 'Invalid page number' }),
        { status: 400, headers: jsonHeaders }
      )
    }

    // Prepare TMDB search parameters
    const params = new URLSearchParams({
      query: query.trim(),
      page: String(page),
      include_adult: 'false',
      language: 'en-US',
      region: 'IN',
    })

    // Request movies from TMDB
    const tmdbResponse = await fetch(
      `${TMDB_BASE_URL}/search/movie?${params.toString()}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${tmdbToken}`,
          Accept: 'application/json',
        },
      }
    )

    if (!tmdbResponse.ok) {
      console.error(
        'TMDB response status:',
        tmdbResponse.status
      )

      return new Response(
        JSON.stringify({
          error: 'TMDB movie search failed',
        }),
        { status: 502, headers: jsonHeaders }
      )
    }

    const data = await tmdbResponse.json()

    // Format results for CineBook
    const movies = data.results.map((movie: any) => ({
      tmdb_id: movie.id,
      title: movie.title,
      original_title: movie.original_title,
      overview: movie.overview,
      poster_path: movie.poster_path,
      poster_url: movie.poster_path
        ? `${TMDB_IMAGE_URL}${movie.poster_path}`
        : null,
      backdrop_path: movie.backdrop_path,
      release_date: movie.release_date,
      rating: movie.vote_average,
      vote_count: movie.vote_count,
      original_language: movie.original_language,
      genre_ids: movie.genre_ids,
      popularity: movie.popularity,
    }))

    return new Response(
      JSON.stringify({
        success: true,
        page: data.page,
        total_pages: data.total_pages,
        total_results: data.total_results,
        results: movies,
      }),
      {
        status: 200,
        headers: jsonHeaders,
      }
    )
  } catch (error) {
    console.error('TMDB search function error:', error)

    return new Response(
      JSON.stringify({
        error: 'An unexpected error occurred while searching movies',
      }),
      { status: 500, headers: jsonHeaders }
    )
  }
})
