import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabaseClient'
import toast from 'react-hot-toast'

export function useFollowStatus(followerId: string | undefined, followingId: string | undefined) {
  return useQuery({
    queryKey: ['follow', followerId, followingId],
    queryFn: async () => {
      if (!followerId || !followingId) return false

      const { data, error } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', followerId)
        .eq('following_id', followingId)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return !!data
    },
    enabled: !!followerId && !!followingId,
  })
}

export function useFollowCounts(userId: string | undefined) {
  return useQuery({
    queryKey: ['followCounts', userId],
    queryFn: async () => {
      if (!userId) return { followers: 0, following: 0 }

      const [followersRes, followingRes] = await Promise.all([
        supabase.from('follows').select('id', { count: 'exact', head: true }).eq('following_id', userId),
        supabase.from('follows').select('id', { count: 'exact', head: true }).eq('follower_id', userId),
      ])

      return {
        followers: followersRes.count || 0,
        following: followingRes.count || 0,
      }
    },
    enabled: !!userId,
  })
}

export function useToggleFollow() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ followerId, followingId }: { followerId: string; followingId: string }) => {
      // Check if follow exists
      const { data: existing } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', followerId)
        .eq('following_id', followingId)
        .single()

      if (existing) {
        // Unfollow
        const { error } = await supabase
          .from('follows')
          .delete()
          .eq('follower_id', followerId)
          .eq('following_id', followingId)

        if (error) throw error
        return false
      } else {
        // Follow
        const { error } = await supabase
          .from('follows')
          .insert({ follower_id: followerId, following_id: followingId })

        if (error) throw error
        return true
      }
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['follow', variables.followerId, variables.followingId] })
      queryClient.invalidateQueries({ queryKey: ['followCounts', variables.followingId] })
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
    },
    onError: () => {
      toast.error('Failed to update follow status')
    },
  })
}


