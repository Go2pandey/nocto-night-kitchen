import { supabase, supabaseConfigError } from '../lib/supabase.js'

const customerAddressColumns = 'id, customer_id, location_id, location_name_snapshot, recipient_name, mobile_number, house_flat_room, building_hostel, street_road, landmark, delivery_instructions, is_default, created_at, updated_at'

export async function fetchCustomerAddresses(customerId) {
  if (!supabase) throw new Error(supabaseConfigError)

  const { data, error } = await supabase
    .from('customer_addresses')
    .select(customerAddressColumns)
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}
