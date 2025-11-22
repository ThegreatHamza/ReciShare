import { supabase } from '../lib/supabaseClient'
import toast from 'react-hot-toast'

export async function uploadRecipeImage(file: File, userId: string): Promise<string> {
  const fileExt = file.name.split('.').pop()
  const fileName = `${userId}-${Math.random().toString(36).substring(2)}.${fileExt}`
  const filePath = `public/recipes/${fileName}`

  const { error: uploadError } = await supabase.storage
    .from('recipes')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (uploadError) {
    toast.error('Failed to upload image')
    throw uploadError
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('recipes').getPublicUrl(filePath)

  return publicUrl
}

export async function deleteRecipeImage(filePath: string) {
  const { error } = await supabase.storage.from('recipes').remove([filePath])

  if (error) {
    toast.error('Failed to delete image')
    throw error
  }
}


