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
  } catch {
    supabaseConfigError = 'Supabase configuration is invalid. Check the client settings.'
  }
}

export { supabase, supabaseConfigError }
