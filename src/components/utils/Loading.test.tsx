import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Loading } from './Loading'

describe('Loading', () => {
  it('renders loading spinner', () => {
    const { container } = render(<Loading />)
    const spinner = container.querySelector('svg')
    expect(spinner).toBeInTheDocument()
  })

  it('renders with text', () => {
    render(<Loading text="Loading recipes..." />)
    expect(screen.getByText('Loading recipes...')).toBeInTheDocument()
  })

  it('renders without text', () => {
    render(<Loading />)
    const textElement = screen.queryByText(/Loading/i)
    expect(textElement).not.toBeInTheDocument()
  })

  it('applies correct size classes', () => {
    const { container, rerender } = render(<Loading size="sm" />)
    const spinner = container.querySelector('.w-4')
    expect(spinner).toBeInTheDocument()

    rerender(<Loading size="md" />)
    const spinnerMd = container.querySelector('.w-8')
    expect(spinnerMd).toBeInTheDocument()

    rerender(<Loading size="lg" />)
    const spinnerLg = container.querySelector('.w-12')
    expect(spinnerLg).toBeInTheDocument()
  })
})

