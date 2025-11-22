import { ShoppingCart } from 'lucide-react'

interface IngredientListProps {
  ingredients: string[]
}

export function IngredientList({ ingredients }: IngredientListProps) {
  if (!ingredients || ingredients.length === 0) {
    return null
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-2 mb-4">
        <ShoppingCart className="w-5 h-5 text-primary-500" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Ingredients</h2>
      </div>
      <ul className="space-y-2">
        {ingredients.map((ingredient, index) => (
          <li
            key={index}
            className="flex items-start gap-3 text-gray-700 dark:text-gray-300"
          >
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
            <span>{ingredient}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}


