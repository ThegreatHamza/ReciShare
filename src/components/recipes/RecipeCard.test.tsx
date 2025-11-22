import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RecipeCard } from './RecipeCard'
import { Recipe } from '../../lib/supabaseClient'

// Mock the useRecipeLikes hook
vi.mock('../../hooks/useLikes', () => ({
  useRecipeLikes: () => ({
    data: { count: 5 },
    isLoading: false,
  }),
}))

const createTestRecipe = (overrides?: Partial<Recipe>): Recipe => ({
  id: '1',
  user_id: 'user1',
  title: 'Test Recipe',
  description: 'A delicious test recipe',
  images: ['https://example.com/image.jpg'],
  ingredients: ['Ingredient 1', 'Ingredient 2'],
  steps: ['Step 1', 'Step 2'],
  tags: ['tag1', 'tag2', 'tag3'],
  prep_time: 15,
  cook_time: 30,
  servings: 4,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  profiles: {
    id: 'user1',
    username: 'testuser',
    full_name: 'Test User',
    avatar_url: null,
    bio: null,
    created_at: '2024-01-01T00:00:00Z',
  },
  ...overrides,
})

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{component}</BrowserRouter>
    </QueryClientProvider>
  )
}

describe('RecipeCard', () => {
  it('renders recipe title', () => {
    const recipe = createTestRecipe()
    renderWithProviders(<RecipeCard recipe={recipe} />)
    expect(screen.getByText('Test Recipe')).toBeInTheDocument()
  })

  it('renders recipe description', () => {
    const recipe = createTestRecipe()
    renderWithProviders(<RecipeCard recipe={recipe} />)
    expect(screen.getByText('A delicious test recipe')).toBeInTheDocument()
  })

  it('renders recipe image when available', () => {
    const recipe = createTestRecipe()
    renderWithProviders(<RecipeCard recipe={recipe} />)
    const image = screen.getByAltText('Test Recipe')
    expect(image).toBeInTheDocument()
    expect(image).toHaveAttribute('src', 'https://example.com/image.jpg')
  })

  it('does not render image when not available', () => {
    const recipe = createTestRecipe({ images: [] })
    renderWithProviders(<RecipeCard recipe={recipe} />)
    const image = screen.queryByAltText('Test Recipe')
    expect(image).not.toBeInTheDocument()
  })

  it('renders prep time', () => {
    const recipe = createTestRecipe()
    renderWithProviders(<RecipeCard recipe={recipe} />)
    expect(screen.getByText('15 min')).toBeInTheDocument()
  })

  it('renders servings', () => {
    const recipe = createTestRecipe()
    renderWithProviders(<RecipeCard recipe={recipe} />)
    expect(screen.getByText('4 servings')).toBeInTheDocument()
  })

  it('renders like count', () => {
    const recipe = createTestRecipe()
    renderWithProviders(<RecipeCard recipe={recipe} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('renders tags', () => {
    const recipe = createTestRecipe()
    renderWithProviders(<RecipeCard recipe={recipe} />)
    expect(screen.getByText('tag1')).toBeInTheDocument()
    expect(screen.getByText('tag2')).toBeInTheDocument()
    expect(screen.getByText('tag3')).toBeInTheDocument()
  })

  it('shows tag overflow indicator when more than 3 tags', () => {
    const recipe = createTestRecipe({ tags: ['tag1', 'tag2', 'tag3', 'tag4', 'tag5'] })
    renderWithProviders(<RecipeCard recipe={recipe} />)
    expect(screen.getByText('+2')).toBeInTheDocument()
  })

  it('renders author username', () => {
    const recipe = createTestRecipe()
    renderWithProviders(<RecipeCard recipe={recipe} />)
    expect(screen.getByText(/by testuser/i)).toBeInTheDocument()
  })

  it('links to recipe page', () => {
    const recipe = createTestRecipe()
    renderWithProviders(<RecipeCard recipe={recipe} />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/recipe/1')
  })
})

