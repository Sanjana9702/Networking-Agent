const HUNTER_API_KEY = import.meta.env.VITE_HUNTER_API_KEY

/**
 * Attempts to find a work email for a person via Hunter.io Email Finder.
 * Requires first name, last name, and a domain (derived from company name heuristically
 * or from their LinkedIn URL).
 *
 * Returns { email, score } or null if not found.
 */
export async function findEmail(person) {
  if (!HUNTER_API_KEY) {
    return null
  }

  const nameParts = person.name.trim().split(/\s+/)
  if (nameParts.length < 2) return null

  const firstName = nameParts[0]
  const lastName = nameParts[nameParts.length - 1]

  // Derive domain from company name — heuristic: lowercase, strip spaces
  // Users can improve this with a company-to-domain lookup service
  const domain = guessDomain(person.company)
  if (!domain) return null

  const url = new URL('https://api.hunter.io/v2/email-finder')
  url.searchParams.set('domain', domain)
  url.searchParams.set('first_name', firstName)
  url.searchParams.set('last_name', lastName)
  url.searchParams.set('api_key', HUNTER_API_KEY)

  try {
    const res = await fetch(url.toString())
    if (!res.ok) return null

    const data = await res.json()
    const email = data?.data?.email
    const score = data?.data?.score ?? 0

    if (!email) return null
    return { email, score }
  } catch {
    return null
  }
}

/**
 * Naive domain guesser from a company name.
 * Examples: "DoorDash" → "doordash.com", "Google" → "google.com"
 * For accuracy, consider integrating Clearbit's Company API.
 */
function guessDomain(company) {
  if (!company) return null
  const slug = company
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim()
  if (!slug) return null
  return `${slug}.com`
}
