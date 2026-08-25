/**
 * Collapsible user/steering bubble: a takeover renderer for the
 * `conversation.chat.node` keys `user` and `steering`. Reproduces the
 * built-in right-aligned user bubble (plain text + reference chips + image
 * rail + JSON extra blocks + hover clock/copy actions) and adds a default
 * max height with an expand/collapse toggle for long messages.
 */

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  IconCheckOutline16, IconCopyOutline16, JsonBlock, MessageText, writeClipboard,
} from '@deepseek-ai/dsh-client-ui-primitives'
import css from './CollapsibleUserBubble.module.css'

/** Default collapsed height: 8 lines of the 24px user-bubble line box. */
const COLLAPSED_MAX_HEIGHT_PX = 192
/** Bubble line height, used to estimate the line count for the toggle label. */
const LINE_HEIGHT_PX = 24

type Translate = (key: string, params?: Record<string, string | number>) => string

/** Structural view of the runtime's user/steering Chat Node this plugin consumes. */
interface CollapsibleUserNode {
  readonly kind: 'user' | 'steering'
  readonly key: string
  readonly data: {
    readonly content: readonly unknown[]
    readonly time: number
    readonly referenceLabels?: readonly string[]
  }
}

interface CollapsibleUserBubbleProps {
  readonly node: CollapsibleUserNode
  readonly renderMessageImages: (input: {
    images: { attachment: unknown }[]
    align: 'end'
  }) => ReactNode
  readonly t: Translate
}

/** Split user content blocks into joined text, image refs, and the rest. */
function contentParts(content: readonly unknown[]): {
  text: string
  images: { attachment: unknown }[]
  rest: unknown[]
} {
  const texts: string[] = []
  const images: { attachment: unknown }[] = []
  const rest: unknown[] = []
  for (const block of content) {
    const b = block as { type?: string; text?: string; attachment?: unknown }
    if (b.type === 'text' && typeof b.text === 'string') texts.push(b.text)
    else if (b.type === 'image' && b.attachment !== undefined) images.push({ attachment: b.attachment })
    else rest.push(block)
  }
  return { text: texts.join(''), images, rest }
}

/**
 * Reference-token projection (plain `/name` and `@name` chips) matching the
 * built-in bubble's decoration language minus its icon glyphs, which are not
 * reachable from an external package. The logged text stays the only truth.
 */
function projectUserText(text: string, sessionLabels: readonly string[]): ReactNode {
  const ranges: { start: number; end: number; label: string; kind: 'session' | 'plain' }[] = []
  for (const rawLabel of [...new Set(sessionLabels)].sort((a, b) => b.length - a.length)) {
    const label = `@${rawLabel}`
    let start = text.indexOf(label)
    while (start >= 0) {
      ranges.push({ start, end: start + label.length, label, kind: 'session' })
      start = text.indexOf(label, start + label.length)
    }
  }
  const re = /(^|\s)(\/[\w-]+|@"[^"\n]+"|@[^\s]+)/gu
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    const tokenStart = m.index + (m[1]?.length ?? 0)
    const rawLabel = m[2] ?? ''
    const label = rawLabel.startsWith('@"')
      ? rawLabel
      : rawLabel.replace(/[.,;:!?，。；：！？]+$/gu, '')
    if (label.length <= 1) continue
    ranges.push({ start: tokenStart, end: tokenStart + label.length, label, kind: 'plain' })
  }
  ranges.sort((a, b) => a.start - b.start
    || (a.kind === b.kind ? b.end - a.end : a.kind === 'session' ? -1 : 1))
  const parts: ReactNode[] = []
  let cursor = 0
  for (const range of ranges) {
    if (range.start < cursor) continue
    const { start: tokenStart, end, label } = range
    if (tokenStart > cursor) parts.push(<MessageText key={cursor} text={text.slice(cursor, tokenStart)} />)
    const displayLabel = label.startsWith('@') && !label.startsWith('@"')
      ? label.slice(1)
      : label
    parts.push(
      <span key={tokenStart} className={css.refChip} title={label}>
        {displayLabel}
      </span>,
    )
    cursor = end
  }
  if (parts.length === 0) return <MessageText text={text} />
  if (cursor < text.length) parts.push(<MessageText key={cursor} text={text.slice(cursor)} />)
  return <>{parts}</>
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** Compact hover clock: HH:mm today, `M月D日 HH:mm` this year, else with the year. */
function formatClock(time: number, now: number, t: Translate): string {
  const d = new Date(time)
  const n = new Date(now)
  const clock = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  if (
    d.getFullYear() === n.getFullYear()
    && d.getMonth() === n.getMonth()
    && d.getDate() === n.getDate()
  ) {
    return clock
  }
  const params = { m: d.getMonth() + 1, d: d.getDate(), time: clock }
  return d.getFullYear() === n.getFullYear()
    ? t('userCollapse.date', params)
    : t('userCollapse.dateYear', { ...params, y: d.getFullYear() })
}

/** Hover-revealed clock + copy row below the bubble (built-in action language). */
function BubbleActions({ text, time, t }: { text: string; time: number; t: Translate }): ReactNode {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => { clearTimeout(timer.current) }, [])
  const onCopy = useCallback(() => {
    void writeClipboard(text).then(() => {
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => { setCopied(false) }, 1_000)
    })
  }, [text])
  return (
    <div className={css.actions}>
      <span className={css.timeStart}>{formatClock(time, Date.now(), t)}</span>
      <button
        type="button"
        className={css.action}
        onClick={onCopy}
        aria-label={copied ? t('userCollapse.copied') : t('userCollapse.copy')}
      >
        {copied ? <IconCheckOutline16 /> : <IconCopyOutline16 />}
      </button>
    </div>
  )
}

/** Collapsible user/steering keyed Chat renderer. */
export const CollapsibleUserBubble = memo(function CollapsibleUserBubble({
  node, renderMessageImages, t,
}: CollapsibleUserBubbleProps) {
  const data = node.data
  const { text, images, rest } = contentParts(data.content)
  const showBubble = text !== '' || rest.length > 0

  const contentRef = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)
  const [lines, setLines] = useState(0)
  const [collapsed, setCollapsed] = useState(true)

  // Measure after content lands: the toggle appears only when the full
  // message truly exceeds the default height.
  useLayoutEffect(() => {
    const el = contentRef.current
    if (el === null) return
    setOverflows(el.scrollHeight > COLLAPSED_MAX_HEIGHT_PX + 4)
    setLines(Math.max(1, Math.ceil(el.scrollHeight / LINE_HEIGHT_PX)))
  }, [data.content])

  const showToggle = overflows && showBubble
  const isCollapsed = showToggle && collapsed

  return (
    <div className={css.userRow} data-time-hover-root>
      <div className={css.userStack}>
        {renderMessageImages({ images, align: 'end' })}
        {showBubble && (
          <div className={css.bubbleShell}>
            <div
              ref={contentRef}
              className={css.bubble}
              data-collapsed={isCollapsed || undefined}
            >
              {projectUserText(text, data.referenceLabels ?? [])}
              {rest.map((block, i) => (
                <JsonBlock
                  key={i}
                  label={t('userCollapse.extraBlock')}
                  payload={block}
                  truncatedLabel={total => t('userCollapse.truncated', { total })}
                />
              ))}
            </div>
            {isCollapsed && <div className={css.fade} aria-hidden="true" />}
          </div>
        )}
        {data.referenceLabels !== undefined && data.referenceLabels.length > 0 && (
          <div className={css.referenceSummary}>
            {t('userCollapse.referenceSummary', { labels: data.referenceLabels.join(t('userCollapse.referenceSeparator')) })}
          </div>
        )}
        {showToggle && (
          <button
            type="button"
            className={css.toggle}
            aria-expanded={!isCollapsed}
            onClick={() => { setCollapsed(current => !current) }}
          >
            {isCollapsed ? t('userCollapse.expand', { lines }) : t('userCollapse.collapse')}
          </button>
        )}
      </div>
      <BubbleActions text={text} time={data.time} t={t} />
    </div>
  )
})
