import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, Like } from '../lib/supabaseClient'
import toast from 'react-hot-toast'

export function useRecipeLikes(recipeId: string | undefined) {
  return useQuery({
    queryKey: ['likes', recipeId],
    queryFn: async () => {
      if (!recipeId) return { count: 0, userLiked: false }

      const { data, error } = await supabase
        .from('likes')
        .select('*')
        .eq('recipe_id', recipeId)

      if (error) throw error

      const {
        data: { user },
      } = await supabase.auth.getUser()
      const userLiked = user ? data.some((like) => like.user_id === user.id) : false

      return { count: data.length, userLiked, likes: data as Like[] }
    },
    enabled: !!recipeId,
  })
}

export function useToggleLike() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ recipeId, userId }: { recipeId: string; userId: string }) => {
      // Check if like exists
      const { data: existing } = await supabase
        .from('likes')
        .select('id')
        .eq('recipe_id', recipeId)
        .eq('user_id', userId)
        .single()

      if (existing) {
        // Unlike
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('recipe_id', recipeId)
          .eq('user_id', userId)

        if (error) throw error
        return false
      } else {
        // Like
        const { error } = await supabase
          .from('likes')
          .insert({ recipe_id: recipeId, user_id: userId })

        if (error) throw error
        return true
      }
    },
    onMutate: async ({ recipeId }) => {
      await queryClient.cancelQueries({ queryKey: ['likes', recipeId] })
      const previous = queryClient.getQueryData(['likes', recipeId])
      
      queryClient.setQueryData(['likes', recipeId], (old: any) => {
        if (!old) return old
        return {
          ...old,
          userLiked: !old.userLiked,
          count: old.userLiked ? old.count - 1 : old.count + 1,
        }
      })

      return { previous }
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['likes', _vars.recipeId], context?.previous)
      toast.error('Failed to update like')
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: ['likes', variables.recipeId] })
    },
  })
}


