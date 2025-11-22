import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types (these should match your Supabase schema)
export interface Profile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
}

export interface Recipe {
  id: string
  user_id: string
  title: string
  description: string | null
  images: string[]
  ingredients: string[]
  steps: string[]
  tags: string[]
  prep_time: number | null
  cook_time: number | null
  servings: number | null
  created_at: string
  updated_at: string
  profiles?: Profile
}

export interface Comment {
  id: string
  recipe_id: string
  user_id: string
  content: string
  created_at: string
  profiles?: Profile
}

export interface Like {
  id: string
  recipe_id: string
  user_id: string
  created_at: string
}

export interface SavedRecipe {
  id: string
  recipe_id: string
  user_id: string
  created_at: string
}

export interface Follow {
  id: string
  follower_id: string
  following_id: string
  created_at: string
}


