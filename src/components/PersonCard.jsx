import { useState, useEffect } from 'react'
import { saveGmailDraft, isGmailConnected } from '../services/gmail'

export default function PersonCard({ person, targetRole, targetCompany }) {
  const [message, setMessage] = useState(person.message || '')

  // Sync message when parent updates it after Claude returns
  useEffect(() => {
    if (person.message) setMessage(person.message)
  }, [person.message])
  const [copied, setCopied] = useState(false)
  const [draftStatus, setDraftStatus] = useState('idle') // 'idle' | 'saving' | 'saved' | 'error'
  const [draftError, setDraftError] = useState('')

  const hasEmail = Boolean(person.email)
  const messageReady = Boolean(message.trim())

  async function handleCopy() {
    await navigator.clipboard.writeText(message)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleSaveDraft() {
    if (!hasEmail || !messageReady) return
    setDraftStatus('saving')
    setDraftError('')
    try {
      await saveGmailDraft({
        to: person.email,
        subject: `Reaching out — ${targetRole} at ${targetCompany}`,
        body: message,
      })
      setDraftStatus('saved')
    } catch (err) {
      setDraftStatus('error')
      setDraftError(err.message)
    }
  }

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-gray-900 truncate">{person.name}</h3>
            {person.emailScore != null && (
              <EmailBadge score={person.emailScore} email={person.email} />
            )}
            {!hasEmail && <span className="badge badge-gray">No email found</span>}
          </div>
          <p className="text-xs text-gray-500 mt-0.5 truncate">
            {[person.title, person.company].filter(Boolean).join(' · ')}
          </p>
        </div>

        {person.linkedInUrl && (
          <a
            href={person.linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost shrink-0 px-2 py-1 text-xs"
            title="View LinkedIn profile"
          >
            <LinkedInIcon />
            Profile
          </a>
        )}
      </div>

      {/* Message editor */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          Draft message
        </label>
        {person.messageLoading ? (
          <div className="textarea h-28 flex items-center justify-center text-gray-400 text-sm gap-2">
            <Spinner />
            Drafting with Claude…
          </div>
        ) : person.messageError ? (
          <div className="textarea h-28 flex items-center justify-center text-red-400 text-sm text-center px-3">
            {person.messageError}
          </div>
        ) : (
          <textarea
            className="textarea h-28"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Message will appear here once drafted…"
          />
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          className="btn-secondary"
          onClick={handleCopy}
          disabled={!messageReady}
          title="Copy message to clipboard"
        >
          {copied ? <CheckIcon /> : <ClipboardIcon />}
          {copied ? 'Copied!' : 'Copy'}
        </button>

        {hasEmail && (
          <button
            className="btn-primary"
            onClick={handleSaveDraft}
            disabled={!messageReady || draftStatus === 'saving' || draftStatus === 'saved' || !isGmailConnected()}
            title={!isGmailConnected() ? 'Connect Gmail first' : `Save draft to ${person.email}`}
          >
            {draftStatus === 'saving' ? (
              <>
                <Spinner />
                Saving…
              </>
            ) : draftStatus === 'saved' ? (
              <>
                <CheckIcon />
                Draft saved
              </>
            ) : (
              <>
                <MailIcon />
                Save Gmail Draft
              </>
            )}
          </button>
        )}

        {draftStatus === 'error' && (
          <span className="text-xs text-red-500 flex-1">{draftError}</span>
        )}
      </div>
    </div>
  )
}

function EmailBadge({ score, email }) {
  const isHighConfidence = score >= 70
  return (
    <span
      className={isHighConfidence ? 'badge badge-green' : 'badge badge-yellow'}
      title={`Email: ${email} (confidence: ${score}%)`}
    >
      {isHighConfidence ? '✓ Email found' : '~ Email (low confidence)'}
    </span>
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

function ClipboardIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}
