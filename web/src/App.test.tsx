import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { http, HttpResponse, delay } from 'msw'
import { server } from './test/mocks/server'
import { createSuccessHandler, createErrorHandler } from './test/mocks/handlers'
import App from './App'

describe('App Component', () => {
  describe('Initial Render', () => {
    it('renders the app title', () => {
      render(<App />)
      expect(screen.getByText('Sticky Dictionary')).toBeInTheDocument()
    })

    it('renders input field with placeholder', () => {
      render(<App />)
      expect(screen.getByPlaceholderText('Enter a word to define...')).toBeInTheDocument()
    })

    it('renders define button', () => {
      render(<App />)
      expect(screen.getByRole('button', { name: /define/i })).toBeInTheDocument()
    })

    it('define button is disabled when input is empty', () => {
      render(<App />)
      expect(screen.getByRole('button', { name: /define/i })).toBeDisabled()
    })

    it('does not show definition area initially', () => {
      render(<App />)
      expect(screen.queryByText(/test definition/i)).not.toBeInTheDocument()
    })
  })

  describe('User Input', () => {
    it('enables define button when user types text', async () => {
      const user = userEvent.setup()
      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')
      const button = screen.getByRole('button', { name: /define/i })

      expect(button).toBeDisabled()

      await user.type(input, 'hello')

      expect(button).not.toBeDisabled()
    })

    it('keeps define button disabled for whitespace-only input', async () => {
      const user = userEvent.setup()
      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')
      const button = screen.getByRole('button', { name: /define/i })

      await user.type(input, '   ')

      expect(button).toBeDisabled()
    })
  })

  describe('Fetching Definition - Button Click', () => {
    it('shows loading state when fetching definition', async () => {
      const user = userEvent.setup()

      // Add delay to MSW handler to simulate slow network
      server.use(
        http.get('http://localhost:5000/api/definitions', async () => {
          await delay(100) // Delay response
          return HttpResponse.json({
            word: 'serendipity',
            definition: 'A test definition.',
          })
        })
      )

      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')
      const button = screen.getByRole('button', { name: /define/i })

      await user.type(input, 'serendipity')
      await user.click(button)

      // Check for loading state immediately after click
      expect(screen.getByText('Loading...')).toBeInTheDocument()

      // Wait for definition to load
      await waitFor(() => {
        expect(screen.getByText(/test definition/i)).toBeInTheDocument()
      })
    })

    it('displays definition after successful fetch', async () => {
      const user = userEvent.setup()
      const testWord = 'serendipity'
      const testDefinition = 'The occurrence of events by chance in a happy way.'

      server.use(createSuccessHandler(testWord, testDefinition))

      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')
      const button = screen.getByRole('button', { name: /define/i })

      await user.type(input, testWord)
      await user.click(button)

      await waitFor(() => {
        expect(screen.getByText(testDefinition)).toBeInTheDocument()
      })
    })

    it('displays the word with highlighting', async () => {
      const user = userEvent.setup()
      const testWord = 'ephemeral'

      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')
      const button = screen.getByRole('button', { name: /define/i })

      await user.type(input, testWord)
      await user.click(button)

      await waitFor(() => {
        expect(screen.getByText(testWord)).toBeInTheDocument()
      })
    })
  })

  describe('Fetching Definition - Enter Key', () => {
    it('fetches definition when user presses Enter', async () => {
      const user = userEvent.setup()
      const testWord = 'hello'
      const testDefinition = 'A friendly greeting.'

      server.use(createSuccessHandler(testWord, testDefinition))

      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')

      await user.type(input, testWord)
      await user.keyboard('{Enter}')

      await waitFor(() => {
        expect(screen.getByText(testDefinition)).toBeInTheDocument()
      })
    })

    it('does not fetch when Enter is pressed with empty input', async () => {
      const user = userEvent.setup()
      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')

      await user.click(input)
      await user.keyboard('{Enter}')

      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })
  })

  describe('Error Handling', () => {
    it('displays error message when API returns non-OK response', async () => {
      const user = userEvent.setup()
      server.use(createErrorHandler(500))

      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')
      const button = screen.getByRole('button', { name: /define/i })

      await user.type(input, 'test')
      await user.click(button)

      await waitFor(() => {
        expect(screen.getByText('Failed to get definition')).toBeInTheDocument()
      })
    })

    it('displays error message when network fails', async () => {
      const user = userEvent.setup()

      // Simulate network error using HttpResponse.error()
      server.use(
        http.get('http://localhost:5000/api/definitions', () => {
          return HttpResponse.error()
        })
      )

      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')
      const button = screen.getByRole('button', { name: /define/i })

      await user.type(input, 'test')
      await user.click(button)

      await waitFor(() => {
        expect(screen.getByText('Error connecting to server')).toBeInTheDocument()
      })
    })
  })

  describe('Multiple Definitions', () => {
    it('updates definition when searching for different words', async () => {
      const user = userEvent.setup()

      render(<App />)

      const input = screen.getByPlaceholderText('Enter a word to define...')
      const button = screen.getByRole('button', { name: /define/i })

      // First word
      await user.type(input, 'first')
      await user.click(button)

      await waitFor(() => {
        expect(screen.getByText(/test definition/i)).toBeInTheDocument()
      })

      // Clear and type second word
      await user.clear(input)
      await user.type(input, 'second')
      await user.click(button)

      await waitFor(() => {
        expect(screen.getByText('second')).toBeInTheDocument()
      })
    })
  })
})
