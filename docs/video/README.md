# Making the Sanket launch video

This needs an Omarchy laptop, Claude Code with the `brag` plugin, and Node 24 or newer.

```bash
git clone https://github.com/Sanket-Wispr/Sanket-Wispr && cd Sanket-Wispr
git checkout docs/launch-video
cp .env.example .env   # add your own SARVAM_API_KEY and GROQ_API_KEY
claude
```

Paste the whole of `docs/video/brag-prompt.md` into Claude Code, then leave the laptop alone. Claude will:
- start the app with your keys;
- open a full-screen browser and drive it;
- record 4 clips with Omarchy's screen recorder;
- check the footage;
- edit the video with `/brag`.

Don't touch the mouse or keyboard while it records, and turn notifications off first. The clips go in `video/recordings/`, which is gitignored, so they stay on your laptop.
