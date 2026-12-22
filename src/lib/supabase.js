import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

let supabase = null
let supabaseConfigError = null

if (!supabaseUrl || !supabaseKey) {
  supabaseConfigError = 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect Supabase.'
} else {
  try {
    supabase = createClient(supabaseUrl, supabaseKey)
  } catch (error) {
    supabaseConfigError = error instanceof Error
      ? error.message
      : 'Supabase configuration is invalid.'
  }
}

export { supabase, supabaseConfigError }
