import { useState, useEffect } from 'react'
import { useRecipes } from '../../hooks/useRecipes'
import { RecipeCard } from './RecipeCard'
import { FeedFilters } from './FeedFilters'
import { Loading } from '../utils/Loading'
import { ErrorMessage } from '../utils/ErrorMessage'

export function RecipeFeed() {
  const [filters, setFilters] = useState<{ tag?: string; sort?: 'newest' | 'popular' }>({
    sort: 'newest',
  })
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useRecipes(filters)

  // Extract all unique tags from recipes
  const availableTags = Array.from(
    new Set(
      data?.pages
        .flat()
        .map((recipe) => recipe.tags)
        .flat()
        .filter(Boolean) || []
    )
  ).sort()

  if (isLoading) {
    return <Loading text="Loading recipes..." />
  }

  if (error) {
    return <ErrorMessage message="Failed to load recipes" onRetry={() => window.location.reload()} />
  }

  const recipes = data?.pages.flat() || []

  if (recipes.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">No recipes found. Be the first to share one!</p>
      </div>
    )
  }

  return (
    <div>
      <FeedFilters onFilterChange={setFilters} availableTags={availableTags} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
      {hasNextPage && (
        <div className="mt-8 text-center">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isFetchingNextPage ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}
    </div>
  )
}


