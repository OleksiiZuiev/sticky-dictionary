import { http, HttpResponse } from 'msw'

const API_BASE_URL = 'http://localhost:5000'

export const handlers = [
  // GET /api/definitions?word={word}
  http.get(`${API_BASE_URL}/api/definitions`, ({ request }) => {
    const url = new URL(request.url)
    const word = url.searchParams.get('word')

    if (!word || word.trim() === '') {
      return HttpResponse.json(
        { error: 'Word parameter is required' },
        { status: 400 }
      )
    }

    // Return a mock definition
    return HttpResponse.json({
      word: word,
      definition: `A ${word} is a test definition for testing purposes.`,
    })
  }),
]

// Helper to create custom handlers for specific tests
export const createSuccessHandler = (word: string, definition: string) =>
  http.get(`${API_BASE_URL}/api/definitions`, ({ request }) => {
    const url = new URL(request.url)
    const requestedWord = url.searchParams.get('word')

    if (requestedWord === word) {
      return HttpResponse.json({ word, definition })
    }

    // Default response
    return HttpResponse.json({
      word: requestedWord,
      definition: `A ${requestedWord} is a test definition.`,
    })
  })

export const createErrorHandler = (statusCode: number = 500) =>
  http.get(`${API_BASE_URL}/api/definitions`, () => {
    return HttpResponse.json(
      { error: 'Internal server error' },
      { status: statusCode }
    )
  })
