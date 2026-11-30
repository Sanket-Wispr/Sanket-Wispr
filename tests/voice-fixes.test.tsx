import { renderToString } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { speak } from '../src/lib/pipeline'
import { TopBar } from '../src/ui/TopBar'

const noop = () => {}

test('no keys disables channel buttons with reason', () => {
  const html = renderToString(<TopBar onMic={noop} onDemo={noop} liveServices="" />)
  const ch = html.match(/<button[^>]*rail-ch[^>]*>/g)!
  expect(ch).toHaveLength(4)
  ch.forEach(b => { expect(b).toContain('disabled'); expect(b).toContain('Needs API keys') })
  expect(html).toContain('Needs API keys. Press Play demo instead</span>')
})

test('active channel stays enabled and is named Stop', () => {
  const html = renderToString(<TopBar onMic={noop} onDemo={noop} activeChannel="victim" liveServices="Sarvam" />)
  const b = html.match(/<button[^>]*Stop Victim SOS[^>]*>/)![0]
  expect(b).not.toContain('disabled')
  expect(b).toContain('aria-pressed="true"')
  expect(html.match(/<button[^>]*rail-ch[^>]*disabled/g)).toHaveLength(3)
})

test('speak with serverTts false never fetches', async () => {
  const fetchMock = vi.fn()
  const speakMock = vi.fn((u: { onend?: () => void }) => u.onend?.())
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('speechSynthesis', { speak: speakMock, cancel: noop })
  vi.stubGlobal('SpeechSynthesisUtterance', class { onend?: () => void; onerror?: () => void; lang = ''; constructor(public text: string) {} })
  await speak({ to: 'mic', lang: 'en', text: 'hi' }, undefined, { serverTts: false })
  expect(fetchMock).not.toHaveBeenCalled()
  expect(speakMock).toHaveBeenCalled()
  vi.unstubAllGlobals()
})
