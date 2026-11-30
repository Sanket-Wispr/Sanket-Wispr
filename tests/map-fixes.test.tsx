import { expect, test } from 'vitest'
import seed from '../demo/seed.json'
import script from '../demo/script.json'
import { runScript } from '../src/lib/demo'
import type { SeedRequest, State, Step } from '../src/lib/types'
import { headline, STALE_MS } from '../src/ui/headline'

const S: State = runScript(script as Step[], seed as SeedRequest[], 1_800_000_000_000)

test('idle prompt depends on live', () => {
  const empty = { ...S, reports: [] }
  expect(headline(empty).detail).toBe('Press Play demo, or pick a channel and speak')
  expect(headline(empty, false).detail).toBe('Press Play demo to watch a full rescue run')
})

test('stale newest report falls back to desk summary', () => {
  expect(headline(S, true, 0).title).toMatch(/^Query/)
  expect(headline(S, true, STALE_MS).title).toMatch(/^Query/)
  const h = headline(S, true, STALE_MS + 1)
  const open = S.requests.filter(q => q.status !== 'rescued').length
  expect(h.title).toBe(`Desk clear // ${open} open ${open === 1 ? 'incident' : 'incidents'}`)
  expect(h.tone).toBe('cyan')
})
