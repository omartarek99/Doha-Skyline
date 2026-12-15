import { ArrowUpRight, Images, Plane, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { landmarkStories } from '@/data/landmark-stories'
import { nationalDay, nationalDaySource } from '@/data/national-day'
import { byId } from '@/lib/data/load'
import { flyTributes, panel, set, useApp } from '@/lib/store/app'
import { messageLimit, nameLimit, type Tribute, type TributeMessage } from '@/lib/tributes/types'
import { useText } from './common'

export function QatarFlag() {
  const { l } = useText()
  return <span className="qatar-flag" role="img" aria-label={nationalDay[l].flag} />
}

export function NationalDayStory() {
  const { l } = useText()
  const copy = nationalDay[l]
  return (
    <div className="edition-story">
      <div className="edition-date">
        <QatarFlag />
        <span>{copy.date}</span>
      </div>
      <p>{copy.historyText}</p>
      <p>{copy.flagText}</p>
      <a className="text-link edition-link" href={nationalDaySource[l]} target="_blank" rel="noreferrer">
        {copy.source} <ArrowUpRight />
      </a>
    </div>
  )
}

export function LandmarkStory() {
  const { l } = useText()
  const id = useApp((s) => s.view.id)
  const site = byId(id)
  const story = id && landmarkStories[id]
  if (!site || !story) return null
  const copy = nationalDay[l]
  return (
    <div className="edition-story">
      <h3>{site.name[l]}</h3>
      <p>{story.overview[l]}</p>
      <div className="story-detail">
        <h3>{copy.look}</h3>
        <p>{story.detail[l]}</p>
      </div>
      <a className="text-link edition-link" href={story.source} target="_blank" rel="noreferrer">
        {copy.reference} <ArrowUpRight />
      </a>
    </div>
  )
}

export function TributeForm() {
  const { l } = useText()
  const copy = nationalDay[l]
  const [name, editName] = useState('')
  const [message, editMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [recent, setRecent] = useState<TributeMessage[] | null>(null)
  const [historyError, setHistoryError] = useState(false)
  const [problem, setProblem] = useState<'error' | 'unavailable' | 'limited' | null>(null)
  const [saving, setSaving] = useState(false)
  const requestId = useRef<string | undefined>(undefined)
  const pending = useRef<AbortController | null>(null)
  useEffect(() => {
    const load = new AbortController()
    void fetch('/api/tributes', { signal: load.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw Error('History unavailable')
        const result = (await response.json()) as { messages: TributeMessage[] }
        setRecent(result.messages)
      })
      .catch(() => {
        if (!load.signal.aborted) setHistoryError(true)
      })
    return () => {
      load.abort()
      pending.current?.abort()
    }
  }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const displayName = name.trim()
    const inscription = message.trim()
    if (!displayName || !inscription || !consent) {
      setProblem('error')
      return
    }
    const request = new AbortController()
    pending.current = request
    requestId.current ??= globalThis.crypto.randomUUID?.()
    setSaving(true)
    setProblem(null)
    try {
      const response = await fetch('/api/tributes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: requestId.current,
          name: displayName,
          message: inscription,
          consent,
        }),
        signal: request.signal,
      })
      if (!response.ok) {
        setProblem(response.status === 429 ? 'limited' : response.status < 500 ? 'error' : 'unavailable')
        return
      }
      const result = (await response.json()) as { tribute: TributeMessage; messages: TributeMessage[] }
      flyTributes([result.tribute, ...result.messages])
    } catch {
      if (!request.signal.aborted) setProblem('unavailable')
    } finally {
      pending.current = null
      if (!request.signal.aborted) setSaving(false)
    }
  }
  return (
    <form className="tribute-form" onSubmit={submit}>
      <p>{copy.tributeIntro}</p>
      <p className="tribute-steps-intro">{copy.tributeSteps}</p>
      <fieldset className="tribute-fields" disabled={saving}>
        <label htmlFor="tribute-name">
          <span className="step-number" aria-hidden="true">
            1
          </span>
          {copy.name}
        </label>
        <input
          id="tribute-name"
          placeholder={copy.namePlaceholder}
          dir="auto"
          maxLength={nameLimit}
          required
          value={name}
          onChange={(e) => {
            requestId.current = undefined
            editName(e.target.value)
          }}
        />
        <label htmlFor="tribute-message">
          <span className="step-number" aria-hidden="true">
            2
          </span>
          {copy.message}
        </label>
        <input
          id="tribute-message"
          placeholder={copy.messagePlaceholder}
          dir="auto"
          maxLength={messageLimit}
          required
          value={message}
          onChange={(e) => {
            requestId.current = undefined
            editMessage(e.target.value)
          }}
        />
        <fieldset>
          <legend>{copy.presets}</legend>
          <div className="tribute-presets">
            {copy.words.map((word) => (
              <button
                key={word}
                type="button"
                aria-pressed={message === word}
                onClick={() => {
                  requestId.current = undefined
                  editMessage(word)
                }}
              >
                {word}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="preview-label">{copy.previewLabel}</div>
        <div className="tribute-preview" aria-hidden="true">
          <QatarFlag />
          <span>
            <strong dir="auto">{message.trim() || copy.words[0]}</strong>
            {name.trim() && <small dir="auto">{name.trim()}</small>}
          </span>
        </div>
        <label className="tribute-consent">
          <input
            type="checkbox"
            required
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span className="step-number" aria-hidden="true">
            3
          </span>
          <span>{copy.consent}</span>
        </label>
      </fieldset>
      {problem && <p role="alert">{copy[problem]}</p>}
      <div className="tribute-form-actions">
        <button className="primary tribute-submit" type="submit" disabled={saving}>
          <span className="step-number" aria-hidden="true">
            4
          </span>
          <Plane />
          {saving ? copy.saving : copy.launch}
        </button>
        {!!recent?.length && (
          <button
            className="text-link"
            type="button"
            disabled={saving}
            onClick={() => flyTributes(recent)}
          >
            <Images />
            {copy.saved}
          </button>
        )}
      </div>
      {!recent?.length && (
        <small role="status">
          {historyError ? copy.unavailable : recent ? copy.empty : copy.loading}
        </small>
      )}
    </form>
  )
}

export function TributeScreen({ tribute, fallback }: { tribute: Tribute; fallback: boolean }) {
  const { l } = useText()
  const copy = nationalDay[l]
  return (
    <>
      <div className="tribute-airspace" role="status">
        <div className={fallback ? 'tribute-fallback' : 'sr'}>
          {tribute.messages.map((message) => (
            <div className="tribute-preview" key={message.id}>
              <span>
                <strong dir="auto">{message.message}</strong>
                <small dir="auto">{message.name}</small>
              </span>
              {fallback && <Plane aria-hidden="true" />}
            </div>
          ))}
        </div>
      </div>
      <div className="tribute-controls">
        <button className="glass secondary" autoFocus onClick={() => set({ tribute: null })}>
          <X />
          {copy.done}
        </button>
        <button className="glass secondary" onClick={() => flyTributes(tribute.messages, tribute.show)}>
          <RotateCcw />
          {copy.replay}
        </button>
        {!tribute.show && (
          <a
            className="glass secondary"
            href={'/' + l + '/keepsake/' + tribute.messages[0].id}
            target="_blank"
            rel="noopener"
          >
            <Images />
            {copy.card}
          </a>
        )}
        <button className="glass secondary" onClick={() => panel('tribute')}>
          <Plane />
          {copy.tribute}
        </button>
      </div>
    </>
  )
}
