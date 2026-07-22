import { supabase, PHOTOS_BUCKET } from './supabaseClient'

export async function listBins() {
  const { data, error } = await supabase
    .from('bins')
    .select('*')
    .order('number', { ascending: true })
  if (error) throw error
  return data
}

export async function getBin(id) {
  const { data, error } = await supabase
    .from('bins')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function createBin({ number, location, items, notes }) {
  const { data, error } = await supabase
    .from('bins')
    .insert({ number, location, items, notes, photos: [] })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateBin(id, fields) {
  const { data, error } = await supabase
    .from('bins')
    .update(fields)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteBin(bin) {
  if (bin.photos?.length) {
    await supabase.storage.from(PHOTOS_BUCKET).remove(bin.photos)
  }
  const { error } = await supabase.from('bins').delete().eq('id', bin.id)
  if (error) throw error
}

export async function uploadBinPhoto(binId, file) {
  const ext = file.name.split('.').pop()
  const path = `${binId}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(PHOTOS_BUCKET).upload(path, file)
  if (error) throw error
  return path
}

export async function deleteBinPhoto(path) {
  const { error } = await supabase.storage.from(PHOTOS_BUCKET).remove([path])
  if (error) throw error
}

export function photoUrl(path) {
  const { data } = supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(path)
  return data.publicUrl
}
