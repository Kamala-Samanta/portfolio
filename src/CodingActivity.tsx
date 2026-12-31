import { useEffect, useMemo, useRef, useState } from 'react'

type Day = { date: string; github: number | null; leetcode: number | null; combined: number | null }
type Coverage = 'complete' | 'partial' | 'unavailable'
type Snapshot = {
  version: 1
  updatedAt: string
  lastCompleteAt: string | null
  sources: Record<'github' | 'leetcode', Coverage>
  days: Day[]
}
type LoadState = 'loading' | 'missing' | 'error' | 'ready'

const snapshotUrl = import.meta.env.VITE_CODING_ACTIVITY_URL || `${import.meta.env.BASE_URL}coding-activity.json`
const dayMs = 86_400_000
const calendarDate = (value: string) => new Date(`${value}T00:00:00Z`)
const dateKey = (value: Date) => value.toISOString().slice(0, 10)
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' })
const monthFormat = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' })
const timestampFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })
const integer = new Intl.NumberFormat('en')
const lavender = '#A78BFA'
const pink = '#F5B8D0'
const thresholds = [0, 25, 46, 70, 100]

function rollingDates() {
  const end = calendarDate(dateKey(new Date()))
  const start = new Date(end)
  const day = start.getUTCDate()
  start.setUTCDate(1)
  start.setUTCFullYear(start.getUTCFullYear() - 1)
  start.setUTCDate(Math.min(day, new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate()))
  return Array.from({ length: (+end - +start) / dayMs }, (_, i) => dateKey(new Date(+start + i * dayMs)))
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isSnapshot(value: unknown): value is Snapshot {
  if (typeof value !== 'object' || !value) return false
  const snap = value as Partial<Snapshot>
  const states = ['complete', 'partial', 'unavailable']
  const isTime = (date: unknown) => typeof date === 'string' && Number.isFinite(Date.parse(date))
  if (snap.version !== 1 || !isTime(snap.updatedAt) || !(snap.lastCompleteAt === null || isTime(snap.lastCompleteAt))
    || !snap.sources || !states.includes(snap.sources.github) || !states.includes(snap.sources.leetcode)
    || !Array.isArray(snap.days) || !snap.days.length || snap.days.length > 366) return false
  const seen = new Set<string>()
  for (const day of snap.days) {
    if (!day || typeof day.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day.date)
      || !Number.isFinite(+calendarDate(day.date)) || dateKey(calendarDate(day.date)) !== day.date || seen.has(day.date)
      || !(day.github === null || isCount(day.github)) || !(day.leetcode === null || isCount(day.leetcode))) return false
    const combined = day.github === null || day.leetcode === null ? null : day.github + day.leetcode
    if (day.combined !== combined || (combined !== null && !isCount(combined))) return false
    seen.add(day.date)
  }
  return true
}

function intensity(count: number) {
  return count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4
}

function tint(color: string, level: number) {
  return `color-mix(in srgb, ${color} ${thresholds[level]}%, #2c2742)`
}

function square(day: Day) {
  const known = day.combined ?? day.github ?? day.leetcode
  if (known === null || known === 0) return '#2c2742'
  const level = intensity(known)
  if (day.github && day.leetcode) {
    return `linear-gradient(135deg, ${tint(lavender, level)} 0% 49%, ${tint(pink, level)} 51% 100%)`
  }
  return tint(day.leetcode ? pink : lavender, level)
}

function readable(count: number | null) {
  return count === null ? 'Unavailable' : integer.format(count)
}

function label(day: Day) {
  return `${dateFormat.format(calendarDate(day.date))}. GitHub contributions: ${readable(day.github)}. LeetCode submissions: ${readable(day.leetcode)}. Combined coding activities: ${readable(day.combined)}.`
}

export default function CodingActivity() {
  const dates = useMemo(rollingDates, [])
  const [state, setState] = useState<LoadState>('loading')
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState(dates.length - 1)
  const [pointed, setPointed] = useState<number | null>(null)
  const [tooltip, setTooltip] = useState({ left: 0, top: 0 })
  const chart = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    const request = new AbortController()
    const timeout = window.setTimeout(() => request.abort(), 12_000)
    let disposed = false
    setState('loading')
    async function load() {
      try {
        const response = await fetch(snapshotUrl, { signal: request.signal, cache: 'no-cache' })
        if (disposed) return
        // Vite/static hosts may return the SPA shell for an unpublished asset.
        if (response.status === 404 || (response.ok && response.headers.get('content-type')?.includes('text/html'))) {
          setState('missing')
          return
        }
        if (!response.ok) throw new Error('Snapshot request failed')
        const data: unknown = await response.json()
        if (!isSnapshot(data)) throw new Error('Invalid activity snapshot')
        if (!disposed) { setSnapshot(data); setState('ready') }
      } catch {
        if (!disposed) setState('error')
      } finally {
        window.clearTimeout(timeout)
      }
    }
    void load()
    return () => { disposed = true; request.abort(); window.clearTimeout(timeout) }
  }, [attempt])

  useEffect(() => {
    if (state === 'ready' && scroll.current) scroll.current.scrollLeft = scroll.current.scrollWidth
  }, [state])

  const days = useMemo(() => {
    const recorded = new Map(snapshot?.days.map(day => [day.date, day]))
    return dates.map(date => recorded.get(date) ?? { date, github: null, leetcode: null, combined: null })
  }, [dates, snapshot])
  const stats = [
    { text: 'GitHub contributions', key: 'github', color: 'text-[#c9b7ff]' },
    { text: 'LeetCode submissions', key: 'leetcode', color: 'text-pink' },
    { text: 'Combined coding activities', key: 'combined', color: 'text-ink' },
  ] as const

  if (state !== 'ready' || !snapshot) {
    return <div className="rounded-xl border border-line bg-night/70 p-4">
      <p role="status" className="text-sm leading-6 text-copy">
        {state === 'loading' ? 'Loading coding activity…' : state === 'missing'
          ? 'The first coding activity snapshot hasn’t been published yet.'
          : 'The saved coding activity couldn’t be loaded.'}
      </p>
      {state === 'error' && <button type="button" onClick={() => setAttempt(x => x + 1)} className="mt-1 min-h-11 rounded-lg px-2 text-sm font-bold text-lavender hover:bg-raised">Try again</button>}
    </div>
  }

  const lead = calendarDate(dates[0]).getUTCDay()
  const weeks = Math.ceil((lead + days.length) / 7)
  const monthLabels = dates.flatMap((date, index) => index === 0 || date.endsWith('-01')
    ? [{ month: monthFormat.format(calendarDate(date)), column: Math.floor((lead + index) / 7) + 1 }] : [])
    .filter((item, index, all) => !all[index + 1] || all[index + 1].column - item.column > 2)
  const active = days[pointed ?? selected]
  const knownDays = days.filter(day => day.github !== null || day.leetcode !== null)
  const havePartial = days.some(day => day.combined === null)
  const stale = Date.now() - Date.parse(snapshot.updatedAt) > 48 * 60 * 60 * 1000
  const columns = { gridTemplateColumns: `repeat(${weeks}, minmax(13px, 1fr))` }

  function move(index: number, focus = false) {
    const next = Math.max(0, Math.min(days.length - 1, index))
    setSelected(next)
    setPointed(null)
    if (focus) buttons.current[next]?.focus()
    else buttons.current[next]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  return <div>
    <dl className="mb-5 grid gap-2 sm:grid-cols-3">
      {stats.map(({ text, key, color }) => {
        const available = days.filter(day => day[key] !== null)
        const total = available.reduce((sum, day) => sum + (day[key] ?? 0), 0)
        return <div key={key} className="rounded-xl border border-line bg-card/70 px-4 py-3">
          <dt className="text-sm text-copy">{text}</dt>
          <dd className={`mt-1 font-display text-2xl font-extrabold ${color}`}>{available.length ? integer.format(total) : '—'}</dd>
          {available.length !== days.length && <dd className="mt-1 text-sm text-copy">{available.length ? `${available.length} of ${days.length} days` : 'Unavailable'}</dd>}
        </div>
      })}
    </dl>
    <div ref={chart} className="relative rounded-xl border border-line bg-night/70 p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p id="calendar-caption" className="text-sm font-semibold text-lavender">Last 12 months · completed UTC days</p>
        <p className="text-sm text-copy">Scroll to see earlier months.</p>
      </div>
      <div ref={scroll} onScroll={() => setPointed(null)} className="overflow-x-auto overscroll-x-contain pb-2" role="region" aria-labelledby="calendar-caption">
        <div className="grid min-w-[44rem] grid-cols-[32px_minmax(0,1fr)] gap-x-2">
          <div className="col-start-2 row-start-1 grid min-h-5 items-start font-mono text-xs text-copy" style={columns} aria-hidden="true">
            {monthLabels.map(({ month, column }) => <span key={column} className="w-max" style={{ gridColumn: column, gridRow: 1, transform: column > weeks - 2 ? 'translateX(-55%)' : undefined }}>{month}</span>)}
          </div>
          <div className="col-start-1 row-start-2 grid auto-rows-[15px] gap-y-1 font-mono text-xs text-copy" aria-hidden="true">
            {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((day, index) => <span key={index}>{day}</span>)}
          </div>
          <div className="col-start-2 row-start-2 grid auto-rows-[15px] items-center gap-y-1" style={columns} onPointerLeave={() => setPointed(null)}>
            {days.map((day, i) => {
              const position = lead + i
              const activeDay = active.date === day.date
              return <button key={day.date} ref={element => { buttons.current[i] = element }} type="button"
                tabIndex={selected === i ? 0 : -1} aria-label={label(day)} aria-pressed={i === selected}
                className={`relative size-3 rounded-[3px] border transition hover:z-10 hover:scale-125 focus-visible:z-10 ${activeDay ? 'outline outline-1 outline-offset-1 outline-lavender' : ''} ${day.combined === null ? 'border-dashed border-[#928ba5]' : 'border-transparent'}`}
                style={{ background: square(day), gridColumn: Math.floor(position / 7) + 1, gridRow: position % 7 + 1 }}
                onPointerEnter={event => {
                  if (event.pointerType !== 'mouse' || !chart.current) return
                  const bounds = chart.current.getBoundingClientRect()
                  const cell = event.currentTarget.getBoundingClientRect()
                  const half = Math.min(118, (bounds.width - 16) / 2)
                  setTooltip({
                    left: Math.max(half + 7, Math.min(bounds.width - half - 7, cell.left - bounds.left + cell.width / 2)),
                    top: cell.top - bounds.top - 7,
                  })
                  setPointed(i)
                }}
                onFocus={() => { setSelected(i); setPointed(null) }}
                onClick={() => { setSelected(i); setPointed(null) }}
                onKeyDown={event => {
                  const offsets: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }
                  if (event.key in offsets || event.key === 'Home' || event.key === 'End') {
                    event.preventDefault()
                    move(event.key === 'Home' ? 0 : event.key === 'End' ? days.length - 1 : i + offsets[event.key], true)
                  }
                }}
              />
            })}
          </div>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-copy">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-2"><i className="size-3 rounded-[3px]" style={{ background: lavender }}/>GitHub</span>
          <span className="inline-flex items-center gap-2"><i className="size-3 rounded-[3px]" style={{ background: pink }}/>LeetCode</span>
          <span className="inline-flex items-center gap-2"><i className="size-3 rounded-[3px] border border-dashed border-[#928ba5] bg-raised"/>Incomplete</span>
        </div>
        <div className="flex items-center gap-1.5"><span className="mr-1">Less</span>{thresholds.map((_, level) => <i key={level} className="size-3 rounded-[3px]" style={{ background: tint(lavender, level) }}/>) }<span className="ml-1">More</span></div>
      </div>
      {pointed !== null && <div aria-hidden="true" className="pointer-events-none absolute z-20 w-59 max-w-[calc(100%-1rem)] -translate-x-1/2 -translate-y-full rounded-lg border border-violet/50 bg-panel px-3 py-2.5 text-sm shadow-xl" style={tooltip}>
        <p className="mb-1 font-bold text-ink">{dateFormat.format(calendarDate(active.date))}</p>
        <dl className="space-y-0.5">{stats.map(({ text, key, color }) => <div key={key} className="flex justify-between gap-2"><dt className="text-copy">{text}</dt><dd className={`shrink-0 font-semibold ${color}`}>{readable(active[key])}</dd></div>)}</dl>
      </div>}
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-line bg-raised/65 px-4 py-3" aria-label="Day details">
      <div className="space-y-1">
        <p className="font-semibold text-ink"><time dateTime={active.date}>{dateFormat.format(calendarDate(active.date))}</time></p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-copy">
          {stats.map(({ text, key, color }) => <li key={key}>{text}: <strong className={color}>{readable(active[key])}</strong></li>)}
        </ul>
      </div>
      <div className="flex gap-1" aria-label="Change selected day" role="group">
        <button type="button" aria-label="Previous day" disabled={(pointed ?? selected) === 0} className="size-11 rounded-lg border border-line text-lavender hover:bg-card disabled:text-muted" onClick={() => move((pointed ?? selected) - 1)}>←</button>
        <button type="button" aria-label="Next day" disabled={(pointed ?? selected) === days.length - 1} className="size-11 rounded-lg border border-line text-lavender hover:bg-card disabled:text-muted" onClick={() => move((pointed ?? selected) + 1)}>→</button>
      </div>
      <p className="sr-only" role="status">{label(days[selected])}</p>
    </div>
    <div className="mt-4 space-y-1.5 text-sm leading-6 text-copy">
      {havePartial && <p><strong className="text-lavender">Partial data.</strong> Dashed squares are missing one or both sources. They use the available count for color; combined totals include only days with both counts.</p>}
      {!knownDays.length && <p>No activity data is available for this date range.</p>}
      {knownDays.length === days.length && !havePartial && days.every(day => day.combined === 0) && <p>No coding activity was recorded in this date range.</p>}
      {snapshot.sources.github !== 'complete' && <p>GitHub’s latest snapshot is {snapshot.sources.github}.</p>}
      {snapshot.sources.leetcode !== 'complete' && <p>LeetCode’s latest snapshot is {snapshot.sources.leetcode}.</p>}
      <p>Last successful snapshot: <time dateTime={snapshot.updatedAt}>{timestampFormat.format(new Date(snapshot.updatedAt))} UTC</time>{stale && ' · May be out of date.'}</p>
      {snapshot.lastCompleteAt !== snapshot.updatedAt && <p>Last complete update: {snapshot.lastCompleteAt ? <time dateTime={snapshot.lastCompleteAt}>{timestampFormat.format(new Date(snapshot.lastCompleteAt))} UTC</time> : 'Not yet available'}</p>}
    </div>
  </div>
}
