const MODEL = 'claude-haiku-4-5-20251001'

/**
 * Drafts a short LinkedIn outreach message for a person given their name, title, and company.
 * API key is kept server-side — calls go through /api/claude (Vercel fn or Vite dev plugin).
 */
export async function draftOutreachMessage(person, targetRole, targetCompany) {
  const prompt = `You are helping someone network on LinkedIn. Draft a short, warm, and personalized LinkedIn connection request message.

Target contact:
- Name: ${person.name}
- Title: ${person.title || 'Professional'}
- Company: ${person.company || targetCompany}

The person sending this message is interested in a "${targetRole}" role at ${targetCompany}.

Requirements:
- 2–3 sentences max
- Mention something specific about their role or company to show it's not a mass blast
- End with a clear but low-pressure ask (e.g., a quick chat or advice)
- Conversational, not salesy
- Do NOT use generic openers like "I hope this message finds you well"
- Do NOT include a subject line, signature, or greeting prefix — just the message body

Respond with only the message text, nothing else.`

  const res = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Claude API failed: ${res.status}`)
  }

  const data = await res.json()
  if (data.error) throw new Error(data.error.message || JSON.stringify(data.error))
  const text = data.content?.[0]?.text?.trim()
  if (!text) throw new Error(`Empty response from model ${MODEL}`)
  return text
}
