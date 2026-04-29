/**
 * Vercel serverless function — proxies requests to SerpAPI.
 * SERPAPI_KEY is kept server-side and never exposed to the browser.
 */
export default async function handler(req, res) {
  const params = new URLSearchParams(req.query)
  params.set('api_key', process.env.SERPAPI_KEY)

  try {
    const response = await fetch(`https://serpapi.com/search.json?${params}`)
    const data = await response.json()
    res.status(response.status).json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
