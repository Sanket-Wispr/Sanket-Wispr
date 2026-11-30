# Making the Sanket launch video

You record the real app with Omarchy's screen recorder, then `/brag` edits the footage into the video.

## 1. Set up (once)
```bash
git clone https://github.com/Sanket-Wispr/Sanket-Wispr && cd Sanket-Wispr
git checkout docs/launch-video
npm ci
cp .env.example .env   # add your own SARVAM_API_KEY and GROQ_API_KEY
```
You also need Claude Code with the `brag` plugin installed.

## 2. Start the real app with your keys
```bash
npm run build && node --env-file=.env server/index.ts
```
Open http://localhost:8787 in a full-screen browser window at 1920×1080. The top bar must say **Live // …**. If it says **Keys not set**, the keys didn't load.

Before you record:
- Close other tabs and turn notifications off.
- Never show `.env` or a terminal on screen.

## 3. Record 5 clips with Omarchy
To start each recording, run the command below and pick the browser window. To stop, run the same command again or use the screen-record keybind.
```bash
omarchy screenrecord --with-desktop-audio --with-microphone-audio
```
Reload the page (Ctrl+R) before each clip.

| Save as | What to do |
|---|---|
| `A-play-demo.mp4` | Click **Play demo** and wait until the button says *Play demo* again, about 1 minute. Don't touch anything while it runs. |
| `B-victim-call.mp4` | Click **Victim SOS** and say, in Hindi or Malayalam, something like *"Paani ghar mein aa gaya, teen log hain, dadi chal nahi sakti, mandir ke peeche."* Then stay quiet. It stops on its own. Wait for the card, the map pin and the spoken reply. |
| `C-stop-cancel.mp4` | Click **Victim SOS**, speak for 2 seconds, then click it again to stop early. Then click it once more, speak, and press **Esc** to cancel. |
| `D-ask-sanket.mp4` | After a Play demo run, click **Ask Sanket** and ask *"Sector 3 mein kitne log abhi bhi phase hain?"* Wait for the spoken answer. |
| `E-phone.mp4` (optional) | Press Ctrl+Shift+M in Chrome DevTools to switch to a phone size, then click Play demo. |

Recordings save to `~/Videos`. Move and rename them:
```bash
mkdir -p video/recordings && mv ~/Videos/<file>.mp4 video/recordings/A-play-demo.mp4   # repeat for each clip
```
`video/` is gitignored, so the clips stay on your laptop.

## 4. Make the video
Start Claude Code in the repo root and paste the whole of `docs/video/brag-prompt.md`.
