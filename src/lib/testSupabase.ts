
import { supabase } from './supabaseClient'

export async function testSupabaseConnection() {
  const { error } = await supabase
    .from('movies')
    .select('id')
    .limit(1)

  if (error && error.code !== '42P01') {
    console.error('Supabase connection error:', error.message)
    return false
  }

  console.log('Supabase client connected successfully!')
  return true
}
