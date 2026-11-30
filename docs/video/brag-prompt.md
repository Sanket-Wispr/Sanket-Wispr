/brag Make a cinematic launch-and-tutorial video for Sanket, about 2:45 long (hard limits: 2:00 to 3:00), 1920×1080, 30fps. Do everything yourself, end to end: Part 1 records the real app with live keys using Omarchy's screen recorder, and Part 2 edits it. Don't ask me to click or record anything.

# Part 1: Record the real app (fully automatic)

## 1. Preflight
Stop with a clear message if any of these fail:
- `command -v omarchy` exists. This flow needs Omarchy's screen recorder.
- `.env` exists in the repo root. **Never read, print, `cat`, `grep` or display `.env`.** Only check that it exists.
- Run `npm ci` if `node_modules` is missing, then `npm run build`.
- Port 8787 is free.
  - If it isn't, stop whatever is on it, but only if it's this app (`curl -s localhost:8787/api/health` returns JSON with `stt`).
  - If something else is on the port, stop and tell me.

## 2. Start the app with live keys
Start `node --env-file=.env server/index.ts` in the background. Then `curl -s localhost:8787/api/health` must show a non-empty `stt` list and non-null `llm` and `tts`. If it doesn't, stop and tell me to add `SARVAM_API_KEY` and `GROQ_API_KEY` to `.env`.

## 3. Drive a visible browser and record it
Write `video/record.mjs`.
- **Driver:** use Playwright only to drive the browser. Run `npm i --no-save playwright` and use `chromium.launch({ channel: 'chrome' })`, falling back to Playwright's Chromium (`npx playwright install chromium`).
- **Browser:**
  - `headless: false`;
  - args `--start-fullscreen`, `--autoplay-policy=no-user-gesture-required`, `--use-fake-ui-for-media-stream`, `--use-fake-device-for-media-stream`, plus the per-take fake-mic file below;
  - `viewport: null`, so the page fills the screen.
- **Recording:** Omarchy records the screen. It is the only recorder; don't use Playwright's `recordVideo`.
  - **Start:** focus the browser, then run `omarchy screenrecord --fullscreen --with-desktop-audio` detached. Poll `omarchy screenrecord --status` until it exits 0 (recording), then wait 1s.
  - **Stop:** run `omarchy screenrecord --stop-recording`. Poll `--status` until it's non-zero. Then take the newest `.mp4` in `${OMARCHY_SCREENRECORD_DIR:-${XDG_VIDEOS_DIR:-$HOME/Videos}}` (read `~/.config/user-dirs.dirs` for `XDG_VIDEOS_DIR`), wait until its size stops changing, and move it to `video/recordings/<take>.mp4`.
- **Takes:** use a fresh browser for each take and reload the page before recording.

| Take | Fake mic (`--use-file-for-fake-audio-capture=`) | Actions |
|---|---|---|
| `A-play-demo` | none | Click `Play demo`. Wait until the `button.rail-play` text is `Play demo` again (max 4 min), plus 3s. |
| `B-victim-call` | `public/demo/clips/01-victim.wav%noloop` | Click `Victim SOS`. Wait until no button has `aria-pressed="true"`, a new `article.card` exists, and 8s have passed for the spoken reply. |
| `C-stop-cancel` | `public/demo/clips/01-victim.wav` | Click `Victim SOS`, and after 2.5s click it again to stop early. Wait for the new card, plus 3s. Click `Victim SOS` again, and after 2s press `Escape`. Wait 3s. |
| `D-ask-sanket` | `public/demo/clips/09-ask.wav%noloop` | Click `Ask Sanket`. Wait until the `.feed` text starts with `Query`, plus 10s for the spoken answer. |

- **Event log:** for each take, write `video/recordings/<take>.json` with the ms offset from the recording start for:
  - every click and key press;
  - each new `article.card`, with its first 3 lines of text;
  - each `.feed` headline change;
  - each `/api/tts` response (`page.on('response')`).

  Poll the DOM every 200ms. Also record which fake-mic WAV was used and the moment it started, which is the channel click.
- **Audio:** desktop audio captures the spoken replies. The fake-mic input is not audible on the desktop, so in Part 2 lay the matching WAV from `public/demo/clips/` under the take, starting at its channel-click offset.
- **Clean up:** close the browser, stop the server, and run `omarchy screenrecord --status` to confirm nothing is still recording.

## 4. Verify the footage
For each take:
- Pull 4 to 6 frames with ffmpeg and look at them.
- Confirm the top bar reads `Live // …` (not `Keys not set`), and that the transcripts are real Hindi or Malayalam (not `(unintelligible audio)`).
- Confirm the audio stream exists and has the replies (check the levels with ffmpeg `volumedetect`).

If a take fails, re-record that take once. If it still fails, stop and tell me what went wrong.

# Part 2: Edit the video

## Footage (from Part 1; use it, don't recreate it)
These are the takes from Part 1, recorded with live API keys and desktop audio. They're in `video/recordings/`, each with a `.json` event log:

| File | What it shows | Used for |
|---|---|---|
| `A-play-demo.mp4` | The full 12-step `Play demo` running live through real speech-to-text, extraction and spoken replies. | Tutorials 2–5 |
| `B-victim-call.mp4` | `Victim SOS` is pressed and a real Hindi call comes in (lay `01-victim.wav` from the click offset). The level meter and the `Stop Victim SOS` button are visible, the card and pin appear, and the reply is spoken. | Tutorial 1 |
| `C-stop-cancel.mp4` | A recording stopped early by clicking again, then one cancelled with Esc. | 3s insert in tutorial 1 |
| `D-ask-sanket.mp4` | A spoken question on `Ask Sanket`, then the answer. | Tutorial 5 (alternative) |

Before writing any composition:
- Inspect every file with ffprobe and keyframe snapshots.
- Use each take's `.json` event log for the key moments. Cut to those real timestamps.
- The recorded audio is the real spoken replies. Add the fake-mic WAVs as the caller's voice at their click offsets, and duck the score under both.
- Don't fake any UI to fill a gap.

## Using the footage
- Tutorial scenes are the real recordings. Crop and push in (slow 1.0 to 1.15 zoom) onto the region being explained, and lay the surveillance POV frame over them (tick rails, timestamp burn-in, frame counter, a subtle scanline).
- Don't redraw or fake UI. Only add callout brackets, step labels and captions on top.
- The labels quoted in the shot list below are illustrative. Live extraction can vary, so use whatever the recording actually shows. Rewrite the VO or captions if a number differs; never alter the footage to match the script.
- The cold open and the title card are the only generated, non-app visuals.


## Concept
Build the whole video in the visual grammar of a classic TV surveillance-thriller title sequence. The entire video is the system's own POV.
- **Grainy surveillance feeds:** low resolution, slight pixelation, timestamp burn-in in the corner, and a frame counter.
- **Hard glitch transitions** between feeds: horizontal tear, RGB split, a 2-frame static burst, and a datamosh smear.
- **Bracket boxes snap onto targets:**
  - Each box has corner brackets only and a small label tab above it.
  - It tracks the subject for a beat, then a classification label types on.
- **A calm narrator** speaks over the feeds in short, declarative sentences, with a pause after each one.
- **Rapid data overlays:** scrolling mono readouts, waveform strips, lat/lng, and a confidence %.
- **The title lands** over a wide night shot after the monologue ends.

All narration, music, labels and logos are original. Don't use any real show's name, logo, characters, theme music or narration text. Match the *feel* exactly, but the words and the score are ours.

**The arc:** the full POV cold open first, then the product working for real, step by step, still seen through the system's eyes, so a judge finishes the video knowing exactly how to use it.

## Look (match the app; it already uses this style)
- **Palette** (real tokens from `src/ui/styles/tokens.css`):
  - void `#05080a`
  - panel `#0a0f12`
  - edge `#22323a`
  - cyan `#6cc7e8` (system / attention)
  - white `#e8eef0`
  - dim `#8fa3ac`
  - red `#ff3b4a` (life at risk; bar `#d9142a`)
  - yellow `#f5c518` (trapped, stable)
  - green `#2bd47d` (safe / rescued)
  - grey `#9aa7ad` (unverified)
- **Type:** Jost for UI headings (caps via tracking), Share Tech Mono for system readouts, and Anek Devanagari / Malayalam / Bangla for native-script replies.
- **System language:**
  - dashed corner-bracket targets locking onto map points;
  - `///` prefixes;
  - `//`-separated readouts (e.g. `VICTIM SOS // CALLER V1 // MALAYALAM`);
  - thin tick rails on the frame edges;
  - faint scanlines;
  - a blinking block cursor on typed lines.
- **Motion:** hard cuts and quick type-on reveals. Brackets snap from 1.6× to 1× as they lock on. There's one slow push-in per scene; avoid floaty easing. Every number, label and transcript in the video must be the app's real copy.

## Audio
- **Music:** an original title-sequence score. It starts with a lone, brooding piano motif in a minor key. Low strings swell under it, then a driving electronic beat and taiko-like hits enter as the montage speeds up. It peaks on the title card and drops to a sustained drone for the tutorial, ducking under voiceover and native-language audio. The final 10 seconds reprise the piano motif. Don't quote or imitate any existing theme's melody.
- **SFX:** relay clicks, a soft lock-on tone, radio static under the radio clips.
- **Voiceover:** a calm, slightly synthetic, low male or female voice in English, with each line printed on screen as typed mono text too. Lines are below. All of them are original; keep them that way.
- **Real audio:** use the app's demo clips from `public/demo/clips/` (`01-victim.wav` through `09-ask.wav`) under the matching scenes, so viewers hear the actual Hindi and Malayalam calls.

## Structure and shot list

### 0:00–0:45 Cold open: the system's POV monologue
- **Feeds.** Everything is grainy generated surveillance-style footage. Use stylised silhouettes, rooftops, flooded lanes and a temple courtyard at night, in abstract or 3D-rendered form. No real people and no real disaster footage.
- **Burn-ins.** Every feed carries `FEED 0x3A // SECTOR 1 // 19:42:07` in the corner and a ticking frame counter. Cut on every beat with glitch transitions.
- **Brackets.** They snap onto subjects in triage colours:
  - a red box on a figure on a rooftop, labelled `VICTIM // LIFE AT RISK`;
  - a yellow box on a family in a window, labelled `TRAPPED // STABLE`;
  - a white box on a boat crew, labelled `RESCUER // TEAM BRAVO`;
  - a cyan box on a woman holding a phone, labelled `FAMILY // SEARCHING`;
  - a grey box flickering on a blurry shape, labelled `UNVERIFIED`.
- **Call strips.** Phone-call waveform strips slide in, each with its transcript typing on in its own script (Devanagari, Malayalam, Bengali) and tagged `LANGUAGE // DETECTED // 94%`.
- **Narration** (original; calm, measured, one line per cut, a beat of silence between lines):
  1. "You are being heard."
  2. "When the water rises, every phone in the valley becomes a voice."
  3. "Most of them are calling for help, in a language the rescue desk may not speak."
  4. "We built a system that listens to every call. Where you are. How many are with you. How long you've been waiting."
  5. "It never sleeps. It never misses a voice."
  6. "Victim, rescuer or family, if you can speak…"
  7. "…we will find you."
- **Title.** The music peaks and the picture glitches to a wide night shot of a flooded village from above, with every bracket box visible at once. They collapse inward to the centre and form the title **SANKET** in tracked Jost. `/// Flood desk` types on beneath it in red mono. Hold for 2 seconds, then a hard glitch cut.

From here on, keep the POV language. Each tutorial scene opens on a glitch cut, its step label types on like a feed burn-in, and the UI is framed as one of the system's feeds (tick rails, timestamp, frame counter).

### 0:45–0:55 What it is
- A still from `A-play-demo.mp4` just after Play is pressed (real footage, not recreated): the top rail, the dark map with four sectors, the incident panel on the right.
- Callouts type on in turn, each with a thin cyan leader line to the UI region:
  - `01 Victim SOS`: people in danger call in.
  - `02 Rescue radio`: teams in the field report.
  - `03 Family search`: relatives looking for someone.
  - `04 Ask Sanket`: the desk asks questions out loud.
- VO: "Four channels. Every call becomes a point on the map, a triage colour, and a reply spoken back in the caller's own language."

### 0:55–1:20 Tutorial 1: a victim calls (this is where the product works)
- On-screen step label: `STEP 1 // PRESS VICTIM SOS AND SPEAK`.
- A cursor clicks **Victim SOS**. The button turns white with a red dot, its label changes to `Stop Victim SOS`, and a level meter pulses with the voice.
- Play `01-victim.wav`. The Intercept box fills: `INTERCEPT /// 01`, `VICTIM SOS // CALLER V1 // <language>`, the native transcript in quotes, and the English translation under it in dim text.
- A red bracket target locks onto the map with a range ring, tagged `TEMPLE // YELLOW // 3` (the first caller reports three people and a grandmother who can't walk). The bottom feed bar reads `New incident // Temple // Sector 1`.
- Reply panel: `TRANSMITTING REPLY // <LANGUAGE> // TO CALLER V1`. The reply appears large in native script and we hear it spoken.
- A small caption runs across the bottom: `Speech → text (Sarvam) → details extracted (LLM) → reply spoken back (Sarvam)`.
- VO: "Press the channel, speak, and it stops on its own when you do. Click again to send early, or press Escape to cancel."

### 1:20–1:35 Tutorial 2: the same place, a second caller
- Play `02-victim.wav`. A second caller reports the same temple. The pins spread apart, linked by a dashed tether, and the feed says `Incident merged // Temple // Sector 1`.
- The incident card on the right shows `Sources: 2 // HI + ML`, and a yellow `Contradiction` alert bar appears: the callers disagree on the head count.
- VO: "Different callers, different languages, one incident. When reports disagree, it doesn't guess. It flags it for a human."

### 1:35–1:55 Tutorial 3: rescue radio
- Static, then play `03-radio.wav` through `07-radio.wav` as a tight montage.
- The radio filler words are stripped from the transcript.
- The operator clicks **Relay to team**. The card changes from `Open` to `Assigned`, with `Team: Bravo`. The reply label reads `TO BRAVO`.
- The team radios back that the rescue is done. The bracket turns green and the tag reads `TEMPLE // RESCUED`. The counter `Callers told safe` ticks from `01` to `02`, and the original caller hears that help has arrived.
- VO: "Relay the job to a team. When they report back, every caller linked to that incident is told, in their language, that they're safe."

### 1:55–2:08 Tutorial 4: family search
- Play `08-family.wav`. A relative describes who they're looking for. The feed reads `Family search // 3 possible matches`, and cyan `Possible match` blocks appear on the cards with their reasons.
- The operator clicks **Confirm match**.
- VO: "Relatives describe who's missing. Sanket matches them against everyone who has called in, and a person confirms the match."

### 2:08–2:20 Tutorial 5: ask the desk
- Play `09-ask.wav`, the question "Sector 3 mein kitne log abhi bhi phase hain?".
- The feed reads `Query // Sector 3`. The spoken Hindi answer appears in large type: `सेक्टर 3 में 5 लोग, 2 क्रिटिकल, सबसे पुरानी रिक्वेस्ट 22 मिनट की।`, with the English beneath it.
- VO: "And the desk can just ask. No dashboards to dig through."

### 2:20–2:45 Run it yourself, then close
- A terminal card in mono types out:
  ```
  git clone https://github.com/Sanket-Wispr/Sanket-Wispr
  docker compose up --build
  → http://localhost:8787
  ```
- Under it: `No keys? Press Play demo // the full rescue runs offline`. Then `Add SARVAM_API_KEY + GROQ_API_KEY in .env to go live` (text only; never show real key values).
- Final card: the brackets close on **SANKET**. Below it: `Voice-first flood rescue // Hindi · Malayalam · Bengali · English`. Then a small credit line: `Built by Ashar, Athul and Niranjan // Scaler × Wispr Flow hackathon`.
- The piano motif returns. A last glitch to a grainy feed of the rooftop from the opening: the red box turns green and its label rewrites to `RESCUED // CALLER TOLD SAFE`.
- VO (quiet, echoing the opening): "You are being heard."
- Cut to black on the blinking cursor.

## Rules
- Every product shot comes from `video/recordings/`. Take colours and fonts for the generated scenes from `src/ui/styles/tokens.css`. Don't invent features; follow the real order of the 12-step `Play demo` script (`demo/script.json`).
- Never show `.env`, API keys, or terminal history that contains them.
- Put all generated files under `video/`. Don't modify app source files.
- When it's done, tell me the path of the final MP4 and its length.
- Keep each tutorial step's label on screen long enough to read, at least 2 seconds.
- Make every native-script line readable: big type, high contrast.
- Keep it accessible: burn in captions for all VO and translated speech.
