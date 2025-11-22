import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, Comment } from '../lib/supabaseClient'
import toast from 'react-hot-toast'

export function useRecipeComments(recipeId: string | undefined) {
  return useQuery({
    queryKey: ['comments', recipeId],
    queryFn: async () => {
      if (!recipeId) return []

      const { data, error } = await supabase
        .from('comments')
        .select('*, profiles(*)')
        .eq('recipe_id', recipeId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as Comment[]
    },
    enabled: !!recipeId,
  })
}

export function useCreateComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ recipeId, userId, content }: { recipeId: string; userId: string; content: string }) => {
      const { data, error } = await supabase
        .from('comments')
        .insert({ recipe_id: recipeId, user_id: userId, content })
        .select('*, profiles(*)')
        .single()

      if (error) throw error
      return data as Comment
    },
    onMutate: async ({ recipeId, userId, content }) => {
      await queryClient.cancelQueries({ queryKey: ['comments', recipeId] })
      
      const optimisticComment: Comment = {
        id: 'temp',
        recipe_id: recipeId,
        user_id: userId,
        content,
        created_at: new Date().toISOString(),
        profiles: undefined,
      }

      queryClient.setQueryData(['comments', recipeId], (old: Comment[] = []) => [optimisticComment, ...old])

      return { previous: queryClient.getQueryData(['comments', recipeId]) }
    },
    onError: (_err, variables, context) => {
      queryClient.setQueryData(['comments', variables.recipeId], context?.previous)
      toast.error('Failed to post comment')
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['comments', variables.recipeId] })
    },
  })
}

export function useDeleteComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ commentId, recipeId }: { commentId: string; recipeId: string }) => {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)

      if (error) throw error
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['comments', variables.recipeId] })
      toast.success('Comment deleted')
    },
    onError: () => {
      toast.error('Failed to delete comment')
    },
  })
}


