import { supabase, supabaseConfigError } from '../lib/supabase.js'

const publicLocationColumns = 'id, name, description, is_serviceable, is_archived, sort_order, delivery_charge, minimum_order_value, free_delivery_threshold, delivery_charges_enabled'

export async function fetchDeliveryLocations({ includeArchived = false } = {}) {
  if (!supabase) throw new Error(supabaseConfigError)

  if (includeArchived) {
    const { data, error } = await supabase.rpc('get_admin_delivery_locations')
    if (error) throw error
    return data ?? []
  }

  let query = supabase
    .from('delivery_locations')
    .select(publicLocationColumns)

  query = query.eq('is_archived', false)

  const { data, error } = await query
    .order('sort_order')
    .order('name')

  if (error) throw error
  return data ?? []
}
