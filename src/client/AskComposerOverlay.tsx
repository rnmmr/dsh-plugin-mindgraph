/**
 * Canvas composer takeover: rides the standard `conversation.input.right`
 * session-scope slot (rendered inside the host composer's trailing row,
 * immediately BEFORE the primary send circle) and covers that circle with a
 * MindGraph "ask the canvas" button.
 *
 * Clicking it — or pressing Enter inside the composer — routes the draft to
 * the canvas ask loop (`/mindgraph/ask`) instead of the host agent, while the
 * composer itself stays the authentic DSH input card (Lexical editor, chips,
 * model/tool controls). The draft is cleared after dispatch so the host
 * machine never resubmits the same text.
 *
 * Enter interception runs on the document in the **capture** phase: the
 * composer's own Lexical handlers register after the browser dispatch reach,
 * so a captured Enter never reaches the host submit machine. IME composition
 * (keyCode 229) and Shift+Enter always pass through.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { InputState } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type { AskReferenceClient } from './graph-api.ts'
import { decodeRef, MINDGRAPH_REF_SOURCE, stripReferenceChips } from './refs.ts'
import { continuesOfficialConversation, runAsk, runAskWithReferences } from './ask-source.ts'
import { isCanvasViewActive } from './canvas-active.ts'

/** Props composed by the `conversation.input.right` slot entry (session scope). */
export type AskComposerOverlayProps = PropsRuntime<'conversation.input.right'> & PropsLocale<'mindgraph'>

/**
 * Decode the composer's mindgraph chips into canvas ask references. The chip
 * payload is the self-contained MindRef JSON (nodeId + optional line range /
 * text) — exactly what the host ask loop consumes. References come from the
 * live chip occurrences, NOT from a canvas selection (the selection is cleared
 * the moment a chip lands, so it is never a reliable carrier).
 */
function referencesFromOccurrences(
  occurrences: InputState['occurrences'],
): AskReferenceClient[] {
  const references: AskReferenceClient[] = []
  for (const occ of occurrences) {
    if (occ.source !== MINDGRAPH_REF_SOURCE) continue
    const ref = decodeRef(occ.ref)
    if (ref === undefined) continue
    references.push({
      nodeId: ref.nodeId,
      ...(ref.startLine !== undefined ? { startLine: ref.startLine } : {}),
      ...(ref.endLine !== undefined ? { endLine: ref.endLine } : {}),
      ...(ref.text ? { text: ref.text } : {}),
    })
  }
  return references
}

/**
 * The trailing entry: a send circle sized and positioned like the host
 * primary (negative right margin + z-index), gated exactly like it (empty or
 * busy disables).
 */
export function AskComposerOverlay({ sessionId, inputActions, useInput, t }: AskComposerOverlayProps) {
  // Stand down unless the canvas view is the selected view (chat/轨迹/版本
  // tabs keep the host agent's composer untouched).
  const [canvasActive, setCanvasActive] = useState(isCanvasViewActive())
  useEffect(() => {
    setCanvasActive(isCanvasViewActive())
  })

  // ALL hooks run before the conditional return — moving the flag check above
  // any hook makes React throw (hook count varies across renders), which is
  // exactly the slot-error we hit. Keep every hook unconditional.
  const input = useInput(s => s)
  const draftRef = useRef(input.draft)
  draftRef.current = input.draft
  const draftEmpty = input.draft.trim().length === 0
  const machineBusy = input.phase === 'adjudicating' || input.phase === 'submitting'
  const canSubmit = !draftEmpty && !machineBusy
  const busyRef = useRef(machineBusy)
  busyRef.current = machineBusy
  const occurrencesRef = useRef(input.occurrences)
  occurrencesRef.current = input.occurrences

  const submitToCanvas = useCallback((): void => {
    // Recompute from live refs (the capture-phase listener holds a stale
    // closure of render-scoped values).
    const text = draftRef.current.trim()
    if (text.length === 0 || busyRef.current) return
    const occurrences = occurrencesRef.current
    const references = referencesFromOccurrences(occurrences)
    // A whole-block reference to the conversation's newest turn continues the
    // official conversation: drop the chip and hand the typed question to the
    // host composer's submit machine, so the turn lands in the 对话 tab and
    // the canvas materializes it after it settles.
    if (references.length > 0 && continuesOfficialConversation(sessionId, references)) {
      const question = stripReferenceChips(draftRef.current, occurrences)
      if (question.length > 0) {
        inputActions.setDraft(question)
        // Commit the chip removal before the host submit machine snapshots the
        // draft; the machine then owns the send and clears the draft.
        setTimeout(() => { inputActions.submit() }, 0)
        return
      }
    }
    if (references.length > 0) void runAskWithReferences(sessionId, text, references)
    else void runAsk(sessionId, text)
    // The draft was consumed by the ask run: discard it so the official
    // machine does not resubmit the same text to the host agent.
    inputActions.setDraft('')
  }, [sessionId, inputActions])

  // Capture-phase Enter interceptor: only inside the host composer card, never
  // for IME composition or Shift+Enter (the host keeps its line-break gesture).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (!canvasActive) return
      if (event.key !== 'Enter' || event.shiftKey) return
      if (event.isComposing) return
      const target = event.target as HTMLElement | null
      if (target === null || !target.closest('[data-composer-card]')) return
      if (draftRef.current.trim().length === 0) return
      if (busyRef.current) return
      event.preventDefault()
      event.stopPropagation()
      submitToCanvas()
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => { document.removeEventListener('keydown', onKeyDown, true) }
  }, [canvasActive, submitToCanvas])

  // Every hook has run: the flag may now gate the RENDER (never the hooks).
  if (!canvasActive) return null

  return (
    <button
      type="button"
      className="mg-ask-composer-btn"
      aria-label={t('ask.send')}
      title={t('ask.send')}
      disabled={!canSubmit}
      onMouseDown={(e) => {
        // Keep the composer's editor focused so typing continues seamlessly
        // (mirrors the host keepFocus gesture).
        e.preventDefault()
      }}
      onClick={() => { submitToCanvas() }}
    >
      {/* Send glyph (same arrow as the host's primary, currentColor). */}
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path
          d="M8.3125 0.980183C8.66767 1.0531 8.97902 1.20418 9.2627 1.43233C9.48724 1.61297 9.73029 1.85793 9.97949 2.10714L14.707 6.83468L13.293 8.24874L9 3.95577V15.0417H7V3.95577L2.70703 8.24874L1.29297 6.83468L6.02051 2.10714C6.26971 1.85793 6.51277 1.61297 6.7373 1.43233C6.97662 1.23986 7.28445 1.04402 7.6875 0.980183C7.8973 0.947006 8.1031 0.95516 8.3125 0.980183Z"
          fill="currentColor"
        />
      </svg>
    </button>
  )
}
