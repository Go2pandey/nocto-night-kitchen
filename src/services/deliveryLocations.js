import { supabase, supabaseConfigError } from '../lib/supabase.js'

const publicLocationColumns = 'id, name, description, is_serviceable, is_archived, sort_order'
const adminLocationColumns = `${publicLocationColumns}, created_at, updated_at`

export async function fetchDeliveryLocations({ includeArchived = false } = {}) {
  if (!supabase) throw new Error(supabaseConfigError)

  let query = supabase
    .from('delivery_locations')
    .select(includeArchived ? adminLocationColumns : publicLocationColumns)

  if (!includeArchived) query = query.eq('is_archived', false)

  const { data, error } = await query
    .order('sort_order')
    .order('name')

  if (error) throw error
  return data ?? []
}
