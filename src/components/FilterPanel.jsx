import { useState } from 'react'

const SENIORITY_OPTIONS = [
  { value: '', label: 'Any level' },
  { value: 'Intern', label: 'Intern' },
  { value: 'Associate', label: 'Associate' },
  { value: 'Senior', label: 'Senior' },
  { value: 'Staff', label: 'Staff' },
  { value: 'Principal', label: 'Principal' },
  { value: 'Lead', label: 'Lead' },
  { value: 'Manager', label: 'Manager' },
  { value: 'Director', label: 'Director' },
  { value: 'VP', label: 'VP' },
  { value: 'Head of', label: 'Head of' },
  { value: 'C-suite', label: 'C-suite (CEO/CTO/CPO…)' },
]

export default function FilterPanel({ filters, onChange }) {
  const [open, setOpen] = useState(false)

  const activeCount = Object.values(filters).filter(Boolean).length

  function update(key, value) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Toggle button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="btn-ghost self-start text-xs gap-1.5 px-2 py-1"
      >
        <FilterIcon />
        Advanced filters
        {activeCount > 0 && (
          <span className="badge bg-indigo-100 text-indigo-700 ml-0.5">{activeCount}</span>
        )}
        <ChevronIcon open={open} />
      </button>

      {/* Filter fields */}
      {open && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 bg-white border border-gray-200 rounded-xl">
          {/* Location */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Location</label>
            <input
              className="input text-sm"
              placeholder="e.g. San Francisco"
              value={filters.location}
              onChange={(e) => update('location', e.target.value)}
            />
          </div>

          {/* School */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">School / University</label>
            <input
              className="input text-sm"
              placeholder="e.g. Stanford, MIT"
              value={filters.school}
              onChange={(e) => update('school', e.target.value)}
            />
          </div>

          {/* Seniority */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Seniority level</label>
            <select
              className="input text-sm"
              value={filters.seniority}
              onChange={(e) => update('seniority', e.target.value)}
            >
              {SENIORITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Keywords */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">Extra keywords</label>
            <input
              className="input text-sm"
              placeholder='e.g. "fintech" "growth"'
              value={filters.keywords}
              onChange={(e) => update('keywords', e.target.value)}
            />
          </div>

          {/* Clear */}
          {activeCount > 0 && (
            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <button
                type="button"
                className="btn-ghost text-xs text-gray-400 hover:text-gray-600"
                onClick={() => onChange({ location: '', school: '', seniority: '', keywords: '' })}
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function FilterIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 10h10M11 16h2" />
    </svg>
  )
}

function ChevronIcon({ open }) {
  return (
    <svg
      className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`}
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}
