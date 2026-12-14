/**
 * Host half of the token-stats bundle.
 *
 * Serves one authenticated Web route, `/token-stats`, that returns per-day
 * token usage aggregated across every stored Session (all chats and the whole
 * history). Usage is read from the authoritative session logs: each
 * `assistant/message` event that carries a provider `usage` record contributes
 * its input/output tokens at the event's timestamp.
 *
 * The route repeats the read from durable session storage because the session
 * log is the only source of truth (plugin state is only a derived, cached
 * view). A short-lived cache avoids re-reading every log on each request.
 */

/** Send a JSON response. */
function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(payload))
}

/** The `connection` service, resolved through the context (its package is browser-side). */
function connectionOf(ctx) {
  return ctx.get('connection')
}

/**
 * Normalise one provider usage record into a clean numeric triple.
 *
 * The authoritative figure for "how many tokens were spent" is the provider
 * `totalTokens` (input + output + cache read/write for the model call). The
 * separate `inputTokens`/`outputTokens` fields describe only the last request's
 * billed tokens, which when summed per step massively understate real usage, so
 * we prefer `totalTokens` for the total and keep input/output for the breakdown.
 * @returns `{ input, output, total }` of non-negative integers, or null when the record carries nothing usable.
 */
function usageTriple(usage) {
  if (typeof usage !== 'object' || usage === null) return null
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0)
  const input = num(usage.inputTokens)
  const output = num(usage.outputTokens)
  const reportedTotal = num(usage.totalTokens)
  if (reportedTotal > 0) {
    // Prefer the provider-reported total; fall back to in+out only when absent.
    return { input, output, total: reportedTotal }
  }
  const total = input + output
  if (total === 0) return null
  return { input, output, total }
}

/** Local calendar day stamp (YYYY-MM-DD) for a timestamp. */
function dayKey(time) {
  const d = new Date(time)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Aggregate every stored session's assistant usage into per-day buckets.
 * Durable storage is the single source of truth (it covers live and closed
 * sessions); the live in-memory store is used only as a fallback when durable
 * storage is unavailable, never in addition to it, so nothing is double counted.
 * @returns a JSON-ready object: `{ days, models, sessionCount }`.
 */
async function collectStats(ctx) {
  const byDay = new Map()
  const byModel = new Map()
  const touchedSessions = new Set()

  const foldEvent = (event, sessionId) => {
    if (event.type !== 'assistant/message') return
    const usage = usageTriple(event.data && event.data.usage)
    if (usage === null) return
    const time = typeof event.time === 'number' ? event.time : Date.now()
    const date = dayKey(time)
    let bucket = byDay.get(date)
    if (!bucket) {
      bucket = { date, input: 0, output: 0, total: 0, messages: 0, sessions: new Set(), models: new Map(), hours: new Map() }
      byDay.set(date, bucket)
    }
    bucket.input += usage.input
    bucket.output += usage.output
    bucket.total += usage.total
    bucket.messages += 1
    if (sessionId !== undefined) bucket.sessions.add(String(sessionId))
    // Hourly totals (local hour) for the day; used for the per-day hours chart.
    const hour = new Date(time).getHours()
    const hourRec = bucket.hours.get(hour) || { hour, total: 0 }
    hourRec.total += usage.total
    bucket.hours.set(hour, hourRec)
    const src = event.data.message && event.data.message.source
      ? (event.data.message.source.model || event.data.message.source.provider)
      : undefined
    const model = typeof src === 'string' && src ? src : 'other'

    const globalModel = byModel.get(model) || { model, input: 0, output: 0, total: 0, messages: 0 }
    globalModel.input += usage.input
    globalModel.output += usage.output
    globalModel.total += usage.total
    globalModel.messages += 1
    byModel.set(model, globalModel)

    const dm = bucket.models.get(model) || { model, input: 0, output: 0, total: 0, messages: 0 }
    dm.input += usage.input
    dm.output += usage.output
    dm.total += usage.total
    dm.messages += 1
    bucket.models.set(model, dm)
  }

  const foldSession = (session) => {
    const id = session.header?.id ?? String(session)
    touchedSessions.add(id)
    const events = typeof session.snapshotEvents === 'function'
      ? session.snapshotEvents()
      : Array.isArray(session.events) ? session.events : []
    for (const event of events) foldEvent(event, id)
  }

  // Durable storage is the single authoritative source: it already contains
  // every session (closed ones and those still live in memory, because live
  // events stream into persistence via `session/event`/`session/flush`).
  // Reading the live in-memory store (`ctx.sessions`) on top of it would count
  // each live session's events twice and double its token usage.
  const persistence = ctx.get('sessionPersistence')
  if (persistence) {
    try {
      const snapshots = await persistence.list()
      await Promise.all(snapshots.map(async (snap) => {
        try {
          const handle = await persistence.open(snap.header.id, 'read')
          const result = await handle.read()
          touchedSessions.add(snap.header.id)
          for (const event of result.events) foldEvent(event, snap.header.id)
          await handle.close()
        } catch {
          // A session that cannot be read contributes nothing this pass.
        }
      }))
    } catch {
      // Fall back to the live store below only when durable storage fails.
      const store = ctx.get('sessions')
      if (store && typeof store.list === 'function') {
        try {
          for (const session of store.list()) foldSession(session)
        } catch {
          // Ignore a live-session error.
        }
      }
    }
  }

  return {
    days: [...byDay.entries()].map(([date, b]) => ({
      date,
      input: b.input,
      output: b.output,
      total: b.total,
      messages: b.messages,
      sessions: b.sessions.size,
      models: [...b.models.values()].sort((a, c) => c.total - a.total),
      hours: [...b.hours.values()].sort((a, c) => a.hour - c.hour),
    })).sort((a, b) => a.date.localeCompare(b.date)),
    models: [...byModel.values()].sort((a, b) => b.total - a.total),
    sessionCount: touchedSessions.size,
  }
}

/** Activate the host half: register the authenticated stats route with a short-lived cache. */
export const inject = ['webServer']

export function apply(ctx) {
  let cache = null
  let cacheTime = 0
  const CACHE_MS = 30_000
  const invalidate = () => { cache = null; cacheTime = 0 }

  return ctx.effect(() => {
    // A committed assistant/usage event can grow the log; expire so the next read re-collects.
    const off = ctx.on('session/event', (_session, event) => {
      if (event && event.type === 'assistant/message') invalidate()
    })

    const disposeRoute = ctx.webServer.register({
      kind: 'exact',
      path: '/token-stats',
      handler: async (req, res) => {
        const connection = connectionOf(ctx)
        const rejection = connection && typeof connection.requestRejection === 'function'
          ? connection.requestRejection(req)
          : undefined
        if (rejection !== undefined) {
          res.statusCode = rejection
          res.end()
          return
        }
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.setHeader('allow', 'GET')
          res.end()
          return
        }
        const now = Date.now()
        if (cache === null || now - cacheTime > CACHE_MS) {
          try {
            cache = await collectStats(ctx)
            cacheTime = now
          } catch (error) {
            sendJson(res, 500, { code: 'stats-failed', message: error instanceof Error ? error.message : String(error) })
            return
          }
        }
        const stats = cache
        // Copy so a concurrent mutation can't tear the payload.
        sendJson(res, 200, {
          days: stats.days,
          models: stats.models,
          sessionCount: stats.sessionCount,
        })
      },
    })

    return () => {
      off()
      if (typeof disposeRoute === 'function') disposeRoute()
    }
  }, 'token-stats: host')
}

// Exported for direct integration tests; not used by the runtime route itself.
export { collectStats }