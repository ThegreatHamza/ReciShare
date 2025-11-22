import { useParams, Link, useNavigate } from 'react-router-dom'
import { Clock, Users, Heart, MessageCircle, Edit, Trash2, ArrowLeft } from 'lucide-react'
import { useRecipe } from '../../hooks/useRecipes'
import { useAuth } from '../../hooks/useAuth'
import { useRecipeLikes, useToggleLike } from '../../hooks/useLikes'
import { useRecipeComments } from '../../hooks/useComments'
import { useDeleteRecipe } from '../../hooks/useRecipes'
import { PhotoGallery } from '../../components/recipes/PhotoGallery'
import { IngredientList } from '../../components/recipes/IngredientList'
import { StepsList } from '../../components/recipes/StepsList'
import { CommentList } from '../../components/interactions/CommentList'
import { CommentForm } from '../../components/interactions/CommentForm'
import { LikeButton } from '../../components/interactions/LikeButton'
import { Loading } from '../../components/utils/Loading'
import { ErrorMessage } from '../../components/utils/ErrorMessage'

export function RecipePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: recipe, isLoading, error } = useRecipe(id)
  const { data: likesData } = useRecipeLikes(id)
  const { data: comments } = useRecipeComments(id)
  const toggleLike = useToggleLike()
  const deleteRecipe = useDeleteRecipe()

  const handleLike = () => {
    if (!user || !id) return
    toggleLike.mutate({ recipeId: id, userId: user.id })
  }

  const handleDelete = async () => {
    if (!id || !recipe) return
    if (!confirm('Are you sure you want to delete this recipe?')) return

    await deleteRecipe.mutateAsync(id)
    navigate('/')
  }

  if (isLoading) {
    return <Loading text="Loading recipe..." />
  }

  if (error || !recipe) {
    return <ErrorMessage message="Failed to load recipe" onRetry={() => window.location.reload()} />
  }

  const isOwner = user?.id === recipe.user_id

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-500 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to feed</span>
      </Link>

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            {recipe.title}
          </h1>
          {isOwner && (
            <div className="flex gap-2">
              <Link
                to={`/recipe/${id}/edit`}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-500 transition-colors"
                aria-label="Edit recipe"
              >
                <Edit className="w-5 h-5" />
              </Link>
              <button
                onClick={handleDelete}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-500 transition-colors"
                aria-label="Delete recipe"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {recipe.description && (
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">{recipe.description}</p>
        )}

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 dark:text-gray-400 mb-4">
          {recipe.prep_time && (
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Prep: {recipe.prep_time} min</span>
            </div>
          )}
          {recipe.cook_time && (
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Cook: {recipe.cook_time} min</span>
            </div>
          )}
          {recipe.servings && (
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{recipe.servings} servings</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {recipe.tags && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {recipe.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Author */}
        {recipe.profiles && (
          <div className="flex items-center justify-between">
            <Link
              to={`/profile/${recipe.user_id}`}
              className="flex items-center gap-3 text-gray-700 dark:text-gray-300 hover:text-primary-500 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold">
                {recipe.profiles.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium">{recipe.profiles.username}</p>
                {recipe.profiles.full_name && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">{recipe.profiles.full_name}</p>
                )}
              </div>
            </Link>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <LikeButton
                recipeId={recipe.id}
                liked={likesData?.userLiked || false}
                count={likesData?.count || 0}
                onLike={handleLike}
                disabled={!user}
              />
              <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                <MessageCircle className="w-5 h-5" />
                <span>{comments?.length || 0}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Images */}
      {recipe.images && recipe.images.length > 0 && (
        <PhotoGallery images={recipe.images} title={recipe.title} />
      )}

      {/* Ingredients */}
      <div className="mb-6">
        <IngredientList ingredients={recipe.ingredients} />
      </div>

      {/* Steps */}
      <div className="mb-6">
        <StepsList steps={recipe.steps} />
      </div>

      {/* Comments */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Comments ({comments?.length || 0})
        </h2>
        {user && <CommentForm recipeId={recipe.id} />}
        <CommentList comments={comments || []} recipeId={recipe.id} />
      </div>
    </div>
  )
}


