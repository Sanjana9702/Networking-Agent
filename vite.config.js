import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // Load ALL env vars (including non-VITE_ ones) for use in server-side plugin
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      devApiPlugin(env),
    ],
  }
})

/**
 * Dev-only plugin that mirrors the Vercel serverless functions locally.
 * Keeps SERPAPI_KEY and ANTHROPIC_API_KEY out of the browser bundle.
 */
function devApiPlugin(env) {
  return {
    name: 'dev-api',
    configureServer(server) {
      // ── SerpAPI proxy ──────────────────────────────────────────────────────
      server.middlewares.use('/api/serp', async (req, res) => {
        try {
          const url = new URL(req.url, 'http://localhost')
          url.searchParams.set('api_key', env.SERPAPI_KEY)
          const upstream = await fetch(`https://serpapi.com/search.json${url.search}`)
          const data = await upstream.json()
          res.setHeader('Content-Type', 'application/json')
          res.statusCode = upstream.status
          res.end(JSON.stringify(data))
        } catch (err) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: err.message }))
        }
      })

      // ── Anthropic proxy ───────────────────────────────────────────────────
      server.middlewares.use('/api/claude', async (req, res) => {
        try {
          let body = ''
          req.on('data', (chunk) => { body += chunk })
          req.on('end', async () => {
            const upstream = await fetch('https://api.anthropic.com/v1/messages', {
              method: 'POST',
              headers: {
                'x-api-key': env.ANTHROPIC_API_KEY,
                'anthropic-version': '2023-06-01',
                'content-type': 'application/json',
              },
              body,
            })
            const data = await upstream.json()
            res.setHeader('Content-Type', 'application/json')
            res.statusCode = upstream.status
            res.end(JSON.stringify(data))
          })
        } catch (err) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: err.message }))
        }
      })
    },
  }
}
