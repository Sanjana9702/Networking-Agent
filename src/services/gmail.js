/**
 * Gmail integration via Gmail REST API v1.
 *
 * Auth: Google OAuth2 implicit flow with gmail.compose scope.
 * The access token is obtained via connectGmail(), stored in sessionStorage,
 * and picked up on return via handleOAuthCallback().
 */

const GMAIL_API = 'https://www.googleapis.com/gmail/v1/users/me'
const OAUTH_CLIENT_ID = import.meta.env.VITE_GOOGLE_OAUTH_CLIENT_ID
// Explicit redirect URI — must exactly match what's registered in Google Cloud Console
const OAUTH_REDIRECT_URI = `${window.location.protocol}//${window.location.host}`
const OAUTH_SCOPE = 'https://www.googleapis.com/auth/gmail.compose'

// ─── Token storage ────────────────────────────────────────────────────────────

let _accessToken = null

export function getAccessToken() {
  if (_accessToken) return _accessToken
  // Check sessionStorage in case user already authed this session
  _accessToken = sessionStorage.getItem('gmail_access_token')
  return _accessToken
}

export function setAccessToken(token) {
  _accessToken = token
  sessionStorage.setItem('gmail_access_token', token)
}

export function clearAccessToken() {
  _accessToken = null
  sessionStorage.removeItem('gmail_access_token')
}

export function isGmailConnected() {
  return Boolean(getAccessToken())
}

// ─── OAuth2 PKCE flow ─────────────────────────────────────────────────────────

/**
 * Redirects the user to Google's OAuth2 consent screen.
 * On return, call handleOAuthCallback() to extract the token.
 */
export function connectGmail() {
  if (!OAUTH_CLIENT_ID) {
    alert('Google OAuth Client ID is not configured. Check your .env file.')
    return
  }

  // Use implicit flow (token response type) — simplest for a pure SPA
  const params = new URLSearchParams({
    client_id: OAUTH_CLIENT_ID,
    redirect_uri: OAUTH_REDIRECT_URI,
    response_type: 'token',
    scope: OAUTH_SCOPE,
    include_granted_scopes: 'true',
    prompt: 'select_account',
  })

  window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`
}

/**
 * Call this on app load to pick up the token from the URL hash after redirect.
 * Returns true if a token was found and stored.
 */
export function handleOAuthCallback() {
  const hash = window.location.hash
  if (!hash) return false

  const params = new URLSearchParams(hash.slice(1))
  const token = params.get('access_token')
  if (!token) return false

  setAccessToken(token)
  // Clean the hash from the URL without a page reload
  window.history.replaceState(null, '', window.location.pathname + window.location.search)
  return true
}

// ─── Gmail REST API ───────────────────────────────────────────────────────────

/**
 * Encodes a draft email in RFC 2822 format, base64url-encoded for the Gmail API.
 */
function encodeDraft({ to, subject, body }) {
  const message = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset=UTF-8',
    '',
    body,
  ].join('\r\n')

  // base64url encode (Gmail API requires URL-safe base64)
  return btoa(unescape(encodeURIComponent(message)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

/**
 * Creates a Gmail draft via the Gmail REST API v1.
 *
 * @param {object} opts
 * @param {string} opts.to        - Recipient email address (leave blank for a blank draft)
 * @param {string} opts.subject   - Email subject line
 * @param {string} opts.body      - Plain-text body
 * @returns {Promise<object>}     - Gmail API draft resource
 */
export async function saveGmailDraft({ to, subject, body }) {
  const token = getAccessToken()
  if (!token) throw new Error('Not connected to Gmail. Please sign in first.')

  const raw = encodeDraft({ to: to || '', subject, body })

  const res = await fetch(`${GMAIL_API}/drafts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message: { raw } }),
  })

  if (res.status === 401) {
    clearAccessToken()
    throw new Error('Gmail session expired. Please reconnect.')
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Gmail API request failed: ${res.status}`)
  }

  return res.json()
}
