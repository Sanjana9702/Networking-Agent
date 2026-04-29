import { useState } from 'react'
import FilterPanel from './FilterPanel'

const EMPTY_FILTERS = { location: '', school: '', seniority: '', keywords: '' }

export default function SearchForm({ onSearch, loading }) {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [filters, setFilters] = useState(EMPTY_FILTERS)

  function handleSubmit(e) {
    e.preventDefault()
    const c = company.trim()
    const r = role.trim()
    if (c && r) onSearch(c, r, filters)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          className="input flex-1"
          placeholder="Company (e.g. DoorDash)"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          disabled={loading}
          required
        />
        <input
          className="input flex-1"
          placeholder="Role (e.g. Senior PM)"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          disabled={loading}
          required
        />
        <button
          type="submit"
          className="btn-primary whitespace-nowrap"
          disabled={loading || !company.trim() || !role.trim()}
        >
          {loading ? (
            <>
              <Spinner />
              Searching…
            </>
          ) : (
            <>
              <SearchIcon />
              Find People
            </>
          )}
        </button>
      </div>

      <FilterPanel filters={filters} onChange={setFilters} />
    </form>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
    </svg>
  )
}
