import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LikeButton } from './LikeButton'

describe('LikeButton', () => {
  it('renders like button with count', () => {
    render(<LikeButton recipeId="1" liked={false} count={5} onLike={vi.fn()} />)
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('shows liked state', () => {
    render(<LikeButton recipeId="1" liked={true} count={10} onLike={vi.fn()} />)
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-label', 'Unlike recipe')
    expect(button.className).toContain('bg-red-50')
  })

  it('shows unliked state', () => {
    render(<LikeButton recipeId="1" liked={false} count={3} onLike={vi.fn()} />)
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-label', 'Like recipe')
    expect(button.className).toContain('bg-gray-100')
  })

  it('calls onLike when clicked', async () => {
    const user = userEvent.setup()
    const onLike = vi.fn()
    render(<LikeButton recipeId="1" liked={false} count={0} onLike={onLike} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    expect(onLike).toHaveBeenCalledTimes(1)
  })

  it('is disabled when disabled prop is true', () => {
    render(<LikeButton recipeId="1" liked={false} count={0} onLike={vi.fn()} disabled />)
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
  })

  it('does not call onLike when disabled', async () => {
    const user = userEvent.setup()
    const onLike = vi.fn()
    render(<LikeButton recipeId="1" liked={false} count={0} onLike={onLike} disabled />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    expect(onLike).not.toHaveBeenCalled()
  })
})

