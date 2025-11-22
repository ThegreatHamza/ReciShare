import { useState, FormEvent } from 'react'
import { Send } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useCreateComment } from '../../hooks/useComments'

interface CommentFormProps {
  recipeId: string
}

export function CommentForm({ recipeId }: CommentFormProps) {
  const { user } = useAuth()
  const createComment = useCreateComment()
  const [content, setContent] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || !content.trim()) return

    try {
      await createComment.mutateAsync({
        recipeId,
        userId: user.id,
        content: content.trim(),
      })
      setContent('')
    } catch (error) {
      console.error(error)
    }
  }

  if (!user) {
    return (
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Please sign in to leave a comment.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="flex gap-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          rows={3}
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
        />
        <button
          type="submit"
          disabled={!content.trim() || createComment.isPending}
          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end"
          aria-label="Post comment"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </form>
  )
}


