import { Trash2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useDeleteComment } from '../../hooks/useComments'
import { Comment } from '../../lib/supabaseClient'
import { Link } from 'react-router-dom'

interface CommentListProps {
  comments: Comment[]
  recipeId: string
}

export function CommentList({ comments, recipeId }: CommentListProps) {
  const { user } = useAuth()
  const deleteComment = useDeleteComment()

  const handleDelete = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return
    await deleteComment.mutateAsync({ commentId, recipeId })
  }

  if (comments.length === 0) {
    return (
      <p className="text-gray-600 dark:text-gray-400 text-center py-8">
        No comments yet. Be the first to comment!
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => {
        const isOwner = user?.id === comment.user_id
        return (
          <div
            key={comment.id}
            className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-0"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {comment.profiles ? (
                    <Link
                      to={`/profile/${comment.user_id}`}
                      className="font-semibold text-gray-900 dark:text-white hover:text-primary-500 transition-colors"
                    >
                      {comment.profiles.username}
                    </Link>
                  ) : (
                    <span className="font-semibold text-gray-900 dark:text-white">Anonymous</span>
                  )}
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(comment.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
              {isOwner && (
                <button
                  onClick={() => handleDelete(comment.id)}
                  className="p-2 text-red-500 hover:text-red-600 transition-colors flex-shrink-0"
                  aria-label="Delete comment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}


