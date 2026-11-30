import type { State } from '../lib/types'
import { landmarkLabel, LANG_NAME } from './labels'

export type Tone = 'red' | 'yellow' | 'green' | 'grey' | 'cyan'

const STATUS_PHRASE = {
  open: 'awaiting relay',
  rescue_pending: 'rescue pending',
  rescued: 'rescued',
} as const

/** After this long with no new report, the feed drops the last report and shows a desk summary. */
export const STALE_MS = 20_000

/** Feed headline for the newest report (ageMs old): bar title, detail line and bar tone. */
export function headline(state: State, live = true, ageMs = 0): { title: string; detail: string; tone: Tone } {
  const r = state.reports.at(-1)
  if (!r) return { title: 'Standing by', detail: live ? 'Press Play demo, or pick a channel and speak' : 'Press Play demo to watch a full rescue run', tone: 'cyan' }
  if (ageMs > STALE_MS) {
    const n = state.requests.filter(q => q.status !== 'rescued').length
    return { title: `Desk clear // ${n} open ${n === 1 ? 'incident' : 'incidents'}`, detail: 'Awaiting next report', tone: 'cyan' }
  }
  const said = r.x.english ?? r.transcript
  if (r.channel === 'ask') return { title: r.x.sector ? `Query // Sector ${r.x.sector}` : 'Query', detail: said, tone: 'cyan' }
  if (r.channel === 'family') {
    const n = state.matches.filter(m => !m.confirmed && m.familyReportId === r.id).length
    return { title: `Family search // ${n} possible matches`, detail: said, tone: 'yellow' }
  }
  const req = state.requests.find(q => q.reportIds.includes(r.id))
  if (!req) return { title: `New incident // ${r.x.landmark ?? 'Unknown location'}`, detail: said, tone: 'grey' }

  const place = landmarkLabel(req.landmarkId, req.sector)
  const langs = [...new Set(req.reportIds.map(id => {
    const l = state.reports.find(x => x.id === id)?.x.language
    return l ? LANG_NAME[l] : 'Unknown'
  }))].join(' + ')
  const n = req.reportIds.length
  const phrase = req.status === 'assigned' ? `team ${req.team} assigned` : STATUS_PHRASE[req.status]
  const detail = `${n} ${n === 1 ? 'report' : 'reports'} // ${langs} // ${req.people} ${req.people === 1 ? 'person' : 'persons'} // ${phrase}`
  const sector = req.sector ? ` // Sector ${req.sector}` : ''

  if (req.triage === 'GREY') return { title: `Unverified report // ${place}`, detail: 'Radio unclear // confirm by callback', tone: 'grey' }
  if (req.status === 'rescued' || (r.channel === 'radio' && r.x.triage === 'GREEN'))
    return { title: `Rescue reported // ${place}`, detail, tone: 'green' }
  const tone = ({ RED: 'red', YELLOW: 'yellow', GREEN: 'green', GREY: 'grey', BLACK: 'red' } as const)[req.triage]
  return { title: `${n > 1 ? 'Incident merged' : 'New incident'} // ${place}${sector}`, detail, tone }
}
