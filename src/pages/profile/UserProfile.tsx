import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useProfile } from '../../hooks/useProfile'
import { useFollowStatus, useFollowCounts, useToggleFollow } from '../../hooks/useFollow'
import { useQuery } from '@tanstack/react-query'
import { supabase, Recipe } from '../../lib/supabaseClient'
import { UserPlus, UserMinus, Edit, Settings } from 'lucide-react'
import { Loading } from '../../components/utils/Loading'
import { ErrorMessage } from '../../components/utils/ErrorMessage'
import { RecipeCard } from '../../components/recipes/RecipeCard'

export function UserProfile() {
  const { userId } = useParams<{ userId: string }>()
  const { user: currentUser } = useAuth()
  const { data: profile, isLoading: profileLoading } = useProfile(userId)
  const { data: isFollowing } = useFollowStatus(currentUser?.id, userId)
  const { data: followCounts } = useFollowCounts(userId)
  const toggleFollow = useToggleFollow()

  const { data: recipes, isLoading: recipesLoading } = useQuery({
    queryKey: ['userRecipes', userId],
    queryFn: async () => {
      if (!userId) return []

      const { data, error } = await supabase
        .from('recipes')
        .select('*, profiles(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as Recipe[]
    },
    enabled: !!userId,
  })

  const handleFollow = () => {
    if (!currentUser || !userId) return
    toggleFollow.mutate({ followerId: currentUser.id, followingId: userId })
  }

  if (profileLoading) {
    return <Loading text="Loading profile..." />
  }

  if (!profile) {
    return <ErrorMessage message="Profile not found" />
  }

  const isOwnProfile = currentUser?.id === userId

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-full bg-primary-500 flex items-center justify-center text-white text-3xl font-bold">
            {profile.username.charAt(0).toUpperCase()}
          </div>

          {/* Info */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {profile.username}
            </h1>
            {profile.full_name && (
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">{profile.full_name}</p>
            )}
            {profile.bio && (
              <p className="text-gray-700 dark:text-gray-300 mb-4">{profile.bio}</p>
            )}

            {/* Stats */}
            <div className="flex gap-6">
              <Link
                to={`/profile/${userId}/recipes`}
                className="text-center"
              >
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {recipes?.length || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Recipes</div>
              </Link>
              <Link
                to={`/profile/${userId}/followers`}
                className="text-center"
              >
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {followCounts?.followers || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Followers</div>
              </Link>
              <Link
                to={`/profile/${userId}/following`}
                className="text-center"
              >
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {followCounts?.following || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Following</div>
              </Link>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {isOwnProfile ? (
              <>
                <Link
                  to={`/profile/${userId}/edit`}
                  className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors flex items-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </Link>
              </>
            ) : (
              <button
                onClick={handleFollow}
                disabled={toggleFollow.isPending}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  isFollowing
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                    : 'bg-primary-500 text-white hover:bg-primary-600'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isFollowing ? (
                  <>
                    <UserMinus className="w-4 h-4" />
                    Unfollow
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Follow
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Recipes */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          {isOwnProfile ? 'My Recipes' : 'Recipes'}
        </h2>
        {recipesLoading ? (
          <Loading text="Loading recipes..." />
        ) : recipes && recipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-600 dark:text-gray-400 py-12">
            No recipes yet.
          </p>
        )}
      </div>
    </div>
  )
}


