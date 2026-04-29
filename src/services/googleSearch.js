// Google Custom Search fallback (only used if SerpAPI is not configured server-side)
const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY
const GOOGLE_CSE_ID = import.meta.env.VITE_GOOGLE_CSE_ID

/**
 * Parses a LinkedIn search result title/snippet into structured person data.
 * Common title formats:
 *   "John Doe - Senior PM at DoorDash | LinkedIn"
 *   "Jane Smith | Senior PM | DoorDash | LinkedIn"
 *   "Bob Lee - DoorDash | LinkedIn"
 */
function parsePersonFromResult(item) {
  const raw = item.title || ''
  // Strip trailing " | LinkedIn" or " - LinkedIn"
  const cleaned = raw.replace(/[\s|–-]+LinkedIn\s*$/i, '').trim()

  let name = ''
  let title = ''
  let company = ''

  // Try "Name - Title at Company" pattern
  const dashAtMatch = cleaned.match(/^(.+?)\s[-–]\s(.+?)\s+at\s+(.+)$/i)
  if (dashAtMatch) {
    name = dashAtMatch[1].trim()
    title = dashAtMatch[2].trim()
    company = dashAtMatch[3].trim()
  } else {
    // Try pipe-separated "Name | Title | Company"
    const parts = cleaned.split('|').map((p) => p.trim()).filter(Boolean)
    if (parts.length >= 3) {
      name = parts[0]
      title = parts[1]
      company = parts[2]
    } else if (parts.length === 2) {
      name = parts[0]
      company = parts[1]
    } else {
      // Try "Name - Company"
      const dashMatch = cleaned.match(/^(.+?)\s[-–]\s(.+)$/)
      if (dashMatch) {
        name = dashMatch[1].trim()
        company = dashMatch[2].trim()
      } else {
        name = cleaned
      }
    }
  }

  // Fallback: try to extract more context from snippet
  const snippet = item.snippet || ''

  return {
    id: item.cacheId || item.link || Math.random().toString(36).slice(2),
    name: name || 'Unknown',
    title: title || extractTitleFromSnippet(snippet),
    company: company || '',
    linkedInUrl: item.link || '',
    snippet,
  }
}

function extractTitleFromSnippet(snippet) {
  // Snippet sometimes has "Title at Company" at the start
  const match = snippet.match(/^([^.·|–\n]{5,60}?)(?:\s+at\s+|\s+·\s+|\s*[|·]\s*)/)
  return match ? match[1].trim() : ''
}

/**
 * Builds a LinkedIn Google search query from role, company, and optional filters.
 * Filters: { location, school, seniority, keywords }
 */
function buildQuery(company, role, filters = {}) {
  const parts = [`site:linkedin.com/in`, `"${role}"`, `"${company}"`]
  if (filters.seniority) parts.push(`"${filters.seniority}"`)
  if (filters.location)  parts.push(`"${filters.location}"`)
  if (filters.school)    parts.push(`"${filters.school}"`)
  if (filters.keywords)  parts.push(filters.keywords) // raw — lets user add quoted phrases
  return parts.join(' ')
}

/**
 * Search LinkedIn for people via SerpAPI (preferred) or Google Custom Search (fallback).
 */
export async function searchPeople(company, role, filters = {}) {
  // Always try SerpAPI first (server-side key via /api/serp)
  // Falls back to Google CSE if VITE_GOOGLE_API_KEY is set
  try {
    return await searchViaSerpApi(company, role, filters)
  } catch (err) {
    if (GOOGLE_API_KEY && GOOGLE_CSE_ID) {
      return searchViaGoogleCSE(company, role, filters)
    }
    throw err
  }
}

/**
 * Search via SerpAPI — sign up free at https://serpapi.com (100 searches/month free)
 */
async function searchViaSerpApi(company, role, filters) {
  const query = buildQuery(company, role, filters)
  const url = new URL('/api/serp', window.location.origin)
  url.searchParams.set('engine', 'google')
  url.searchParams.set('q', query)
  url.searchParams.set('num', '10')
  // api_key is injected server-side by /api/serp (Vercel fn or Vite dev plugin)

  const res = await fetch(url.toString())
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error || `SerpAPI search failed: ${res.status}`)
  }

  const data = await res.json()
  const items = (data.organic_results || []).map((r) => ({
    title: r.title || '',
    snippet: r.snippet || '',
    link: r.link || '',
    cacheId: r.link,
  }))

  return items.map(parsePersonFromResult).filter((p) => p.name && p.name !== 'Unknown')
}

/**
 * Search via Google Custom Search JSON API (requires Google Cloud project + billing)
 */
async function searchViaGoogleCSE(company, role, filters) {
  if (!GOOGLE_API_KEY || !GOOGLE_CSE_ID) {
    throw new Error('No search API configured. Add VITE_SERPAPI_KEY to your .env file.')
  }

  const query = buildQuery(company, role, filters)
  const url = new URL('https://www.googleapis.com/customsearch/v1')
  url.searchParams.set('key', GOOGLE_API_KEY)
  url.searchParams.set('cx', GOOGLE_CSE_ID)
  url.searchParams.set('q', query)
  url.searchParams.set('num', '10')

  const res = await fetch(url.toString())
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Google Search failed: ${res.status}`)
  }

  const data = await res.json()
  const items = data.items || []

  return items.map(parsePersonFromResult).filter((p) => p.name && p.name !== 'Unknown')
}
