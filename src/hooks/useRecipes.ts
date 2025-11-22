import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, Recipe } from '../lib/supabaseClient'
import toast from 'react-hot-toast'

export function useRecipes(filters?: { tag?: string; sort?: 'newest' | 'popular' }) {
  return useInfiniteQuery({
    queryKey: ['recipes', filters],
    queryFn: async ({ pageParam = 0 }) => {
      let query = supabase
        .from('recipes')
        .select('*, profiles(*)')
        .range(pageParam * 20, (pageParam + 1) * 20 - 1)

      if (filters?.tag) {
        query = query.contains('tags', [filters.tag])
      }

      if (filters?.sort === 'popular') {
        query = query.order('created_at', { ascending: false })
      } else {
        query = query.order('created_at', { ascending: false })
      }

      const { data, error } = await query

      if (error) throw error
      return data as Recipe[]
    },
    getNextPageParam: (lastPage, pages) => {
      return lastPage.length === 20 ? pages.length : undefined
    },
    initialPageParam: 0,
  })
}

export function useRecipe(recipeId: string | undefined) {
  return useQuery({
    queryKey: ['recipe', recipeId],
    queryFn: async () => {
      if (!recipeId) return null

      const { data, error } = await supabase
        .from('recipes')
        .select('*, profiles(*)')
        .eq('id', recipeId)
        .single()

      if (error) throw error
      return data as Recipe
    },
    enabled: !!recipeId,
  })
}

export function useCreateRecipe() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (recipe: Omit<Recipe, 'id' | 'created_at' | 'updated_at' | 'profiles'>) => {
      const { data, error } = await supabase
        .from('recipes')
        .insert(recipe)
        .select('*, profiles(*)')
        .single()

      if (error) throw error
      return data as Recipe
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      toast.success('Recipe created successfully!')
    },
    onError: (error) => {
      toast.error('Failed to create recipe')
      console.error(error)
    },
  })
}

export function useUpdateRecipe() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...recipe }: Partial<Recipe> & { id: string }) => {
      const { data, error } = await supabase
        .from('recipes')
        .update({ ...recipe, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select('*, profiles(*)')
        .single()

      if (error) throw error
      return data as Recipe
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      queryClient.invalidateQueries({ queryKey: ['recipe', data.id] })
      toast.success('Recipe updated successfully!')
    },
    onError: (error) => {
      toast.error('Failed to update recipe')
      console.error(error)
    },
  })
}

export function useDeleteRecipe() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (recipeId: string) => {
      const { error } = await supabase
        .from('recipes')
        .delete()
        .eq('id', recipeId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      toast.success('Recipe deleted successfully!')
    },
    onError: (error) => {
      toast.error('Failed to delete recipe')
      console.error(error)
    },
  })
}


