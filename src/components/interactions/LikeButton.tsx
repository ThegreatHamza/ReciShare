import { Heart } from 'lucide-react'

interface LikeButtonProps {
  recipeId: string
  liked: boolean
  count: number
  onLike: () => void
  disabled?: boolean
}

export function LikeButton({ liked, count, onLike, disabled }: LikeButtonProps) {
  return (
    <button
      onClick={onLike}
      disabled={disabled}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
        liked
          ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400'
          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
      aria-label={liked ? 'Unlike recipe' : 'Like recipe'}
    >
      <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
      <span className="font-medium">{count}</span>
    </button>
  )
}


