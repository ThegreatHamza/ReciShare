import { ListOrdered } from 'lucide-react'

interface StepsListProps {
  steps: string[]
}

export function StepsList({ steps }: StepsListProps) {
  if (!steps || steps.length === 0) {
    return null
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-2 mb-4">
        <ListOrdered className="w-5 h-5 text-primary-500" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Instructions</h2>
      </div>
      <ol className="space-y-4">
        {steps.map((step, index) => (
          <li key={index} className="flex gap-4">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-semibold">
              {index + 1}
            </span>
            <p className="text-gray-700 dark:text-gray-300 pt-1">{step}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}


