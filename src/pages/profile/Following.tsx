import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase, Profile } from '../../lib/supabaseClient'
import { Loading } from '../../components/utils/Loading'
import { ErrorMessage } from '../../components/utils/ErrorMessage'

export function Following() {
  const { userId } = useParams<{ userId: string }>()

  const { data: following, isLoading } = useQuery({
    queryKey: ['following', userId],
    queryFn: async () => {
      if (!userId) return []

      const { data, error } = await supabase
        .from('follows')
        .select('following_id, profiles!follows_following_id_fkey(*)')
        .eq('follower_id', userId)

      if (error) throw error
      return (data || []).map((item: any) => item.profiles).filter(Boolean) as Profile[]
    },
    enabled: !!userId,
  })

  if (isLoading) {
    return <Loading text="Loading..." />
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Following</h1>
      {following && following.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {following.map((profile) => (
            <Link
              key={profile.id}
              to={`/profile/${profile.id}`}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold">
                {profile.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{profile.username}</p>
                {profile.full_name && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">{profile.full_name}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <ErrorMessage message="Not following anyone yet" />
      )}
    </div>
  )
}


