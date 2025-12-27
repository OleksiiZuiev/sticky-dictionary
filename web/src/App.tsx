import { useState } from 'react'

function App() {
  const [inputText, setInputText] = useState('')
  const [definition, setDefinition] = useState('')
  const [definedWord, setDefinedWord] = useState('')

  const handleDefine = async () => {
    const word = inputText.trim()
    if (!word) return

    setDefinedWord(word)
    setDefinition('Loading...')

    try {
      const response = await fetch(
        `http://localhost:5000/api/definitions?word=${encodeURIComponent(word)}`
      )

      if (!response.ok) {
        setDefinition('Failed to get definition')
        return
      }

      const data = await response.json()
      setDefinition(data.definition)
    } catch {
      setDefinition('Error connecting to server')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
          Sticky Dictionary
        </h1>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && inputText.trim() && handleDefine()}
              placeholder="Enter a word to define..."
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         dark:bg-gray-700 dark:text-white"
            />
            <button
              onClick={handleDefine}
              disabled={!inputText.trim()}
              className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md
                         hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500
                         focus:ring-offset-2 disabled:bg-gray-300 disabled:cursor-not-allowed
                         transition-colors"
            >
              Define
            </button>
          </div>
        </div>

        {definition && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="mb-2">
              <span className="text-xl font-semibold text-blue-600 dark:text-blue-400 bg-yellow-100 dark:bg-yellow-900/30 px-2 py-1 rounded">
                {definedWord}
              </span>
            </div>
            <p className="text-gray-700 dark:text-gray-300 mt-4">
              {definition}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
