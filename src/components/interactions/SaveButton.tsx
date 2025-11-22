import { Bookmark } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabaseClient'
import toast from 'react-hot-toast'

interface SaveButtonProps {
  recipeId: string
}

export function SaveButton({ recipeId }: SaveButtonProps) {
  const { user } = useAuth()
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    if (!user) {
      toast.error('Please sign in to save recipes')
      return
    }

    setLoading(true)
    try {
      if (saved) {
        const { error } = await supabase
          .from('saved_recipes')
          .delete()
          .eq('recipe_id', recipeId)
          .eq('user_id', user.id)

        if (error) throw error
        setSaved(false)
        toast.success('Recipe unsaved')
      } else {
        const { error } = await supabase
          .from('saved_recipes')
          .insert({ recipe_id: recipeId, user_id: user.id })

        if (error) throw error
        setSaved(true)
        toast.success('Recipe saved!')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update save status')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleSave}
      disabled={loading || !user}
      className={`p-2 rounded-lg transition-colors ${
        saved
          ? 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
      aria-label={saved ? 'Unsave recipe' : 'Save recipe'}
    >
      <Bookmark className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
    </button>
  )
}


