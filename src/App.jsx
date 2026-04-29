import { useState, useEffect } from 'react'
import SearchForm from './components/SearchForm'
import ResultsQueue from './components/ResultsQueue'
import { searchPeople } from './services/googleSearch'
import { draftOutreachMessage } from './services/claude'
import { findEmail } from './services/hunter'
import { handleOAuthCallback, isGmailConnected, connectGmail, clearAccessToken } from './services/gmail'

export default function App() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [people, setPeople] = useState([])
  const [lastSearch, setLastSearch] = useState({ company: '', role: '' })
  const [gmailConnected, setGmailConnected] = useState(false)

  // Pick up Gmail OAuth token from URL hash on redirect return
  useEffect(() => {
    const tokenFound = handleOAuthCallback()
    if (tokenFound) setGmailConnected(true)
    else setGmailConnected(isGmailConnected())
  }, [])

  async function handleSearch(company, role, filters = {}) {
    setLoading(true)
    setError('')
    setPeople([])
    setLastSearch({ company, role })

    try {
      const results = await searchPeople(company, role, filters)

      if (!results.length) {
        setError('No results found. Try adjusting the company name or role title.')
        return
      }

      // Seed the card list immediately so the UI appears responsive
      const initial = results.map((p) => ({
        ...p,
        messageLoading: true,
        messageError: null,
        message: '',
        email: null,
        emailScore: null,
      }))
      setPeople(initial)

      // Fan out: Claude + Hunter in parallel for each person
      results.forEach((person, idx) => {
        // Claude draft
        draftOutreachMessage(person, role, company)
          .then((message) => {
            setPeople((prev) =>
              prev.map((p, i) =>
                i === idx ? { ...p, message, messageLoading: false, messageError: null } : p
              )
            )
          })
          .catch((err) => {
            setPeople((prev) =>
              prev.map((p, i) =>
                i === idx ? { ...p, messageLoading: false, messageError: `Claude error: ${err.message}` } : p
              )
            )
          })

        // Hunter email lookup
        findEmail(person)
          .then((result) => {
            if (result) {
              setPeople((prev) =>
                prev.map((p, i) =>
                  i === idx ? { ...p, email: result.email, emailScore: result.score } : p
                )
              )
            }
          })
          .catch(() => {
            // silently ignore email lookup failures
          })
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleGmailToggle() {
    if (gmailConnected) {
      clearAccessToken()
      setGmailConnected(false)
    } else {
      connectGmail()
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <NetworkIcon />
            <span className="font-semibold text-gray-900 text-sm tracking-tight">Networking Agent</span>
          </div>

          {/* Gmail connect button */}
          <button
            onClick={handleGmailToggle}
            className={gmailConnected ? 'btn-secondary text-green-700 border-green-300' : 'btn-secondary'}
            title={gmailConnected ? 'Click to disconnect Gmail' : 'Connect Gmail to save drafts'}
          >
            <GmailIcon />
            {gmailConnected ? 'Gmail connected' : 'Connect Gmail'}
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        {/* Search section */}
        <section>
          <div className="mb-5">
            <h1 className="text-2xl font-bold text-gray-900">Find people to reach out to</h1>
            <p className="text-sm text-gray-500 mt-1">
              Enter a company and role — we'll find relevant people on LinkedIn and draft personalized outreach for each.
            </p>
          </div>
          <SearchForm onSearch={handleSearch} loading={loading} />
        </section>

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Empty state after load */}
        {!loading && !error && !people.length && (
          <EmptyState />
        )}

        {/* Results */}
        {people.length > 0 && (
          <ResultsQueue
            people={people}
            targetRole={lastSearch.role}
            targetCompany={lastSearch.company}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-4">
        <p className="text-center text-xs text-gray-400">
          Networking Agent · Powered by Google Search, Claude, and Hunter.io
        </p>
      </footer>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
      <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center">
        <NetworkIcon className="text-indigo-400" large />
      </div>
      <p className="text-sm text-gray-500 max-w-xs">
        Enter a company and role above to find people and generate personalized outreach messages.
      </p>
    </div>
  )
}

function NetworkIcon({ className = 'text-indigo-600', large = false }) {
  return (
    <svg
      className={`${large ? 'h-6 w-6' : 'h-5 w-5'} ${className}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <circle cx="12" cy="5" r="2" />
      <circle cx="5" cy="19" r="2" />
      <circle cx="19" cy="19" r="2" />
      <path strokeLinecap="round" d="M12 7v4M12 11l-5.5 6M12 11l5.5 6" />
    </svg>
  )
}

function GmailIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 010 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
    </svg>
  )
}
