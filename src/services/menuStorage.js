import { supabase } from '../lib/supabase.js'

export const MENU_IMAGE_BUCKET = 'nocto-menu-images'

const imageTypes = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
])
const maxImageSize = 10 * 1024 * 1024

export async function uploadMenuImage(file, productId) {
  if (!supabase) throw new Error('Supabase is not configured.')
  if (typeof File === 'undefined' || !(file instanceof File)) {
    throw new Error('Choose a food image to upload.')
  }

  const extension = imageTypes.get(file.type)
  if (!extension) {
    throw new Error('Images must be JPEG, PNG, or WebP.')
  }
  if (file.size === 0 || file.size > maxImageSize) {
    throw new Error('Images must be larger than 0 bytes and no larger than 10 MB.')
  }
  if (typeof productId !== 'string' || productId.length === 0) {
    throw new Error('A product ID is required before uploading an image.')
  }
  if (!globalThis.crypto?.randomUUID) {
    throw new Error('Secure image uploads are unavailable in this browser.')
  }

  const path = `${productId}/${globalThis.crypto.randomUUID()}.${extension}`
  const { error } = await supabase.storage
    .from(MENU_IMAGE_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    })

  if (error) throw new Error(`Image upload failed: ${error.message}`)

  const { data } = supabase.storage.from(MENU_IMAGE_BUCKET).getPublicUrl(path)
  if (!data?.publicUrl) {
    throw new Error('Supabase did not return a public URL. The uploaded file was retained for safe manual review.')
  }

  return { path, url: data.publicUrl }
}
