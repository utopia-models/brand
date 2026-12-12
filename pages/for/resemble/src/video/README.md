# The walkthrough video (video.mp4), how it was made

- Script: `beats.json` (Hook, Diagram x6, Claim, Close; the spoken line and the diagram boxes lit per beat). Sections follow the Universe script spec (fleet `docs/universe/video-system.md`); facts from fleet `docs/features/video-specs/universe-technical/v01/facts.md`.
- Voice: Piper `en_US-ryan-high`, a stock voice (never a clone of Tyler), one wav per beat padded to the beat length.
- Diagram: `../diagram.d2` rendered once per beat with the unlit boxes at 18% opacity (D2 + ELK, official Google Cloud icons).
- Look B (catalog universe-videos `spec.look`): 480x270 rectangle bottom right, no subtitles. Here the rectangle holds the live demo (`rec.py`, Playwright recording of `../index.html#demo`) because no take of Tyler exists for this video.
- Compose: ffmpeg concat of the beat frames + concat of the padded wavs + the demo recording overlaid at 1402,772; H.264 CRF 24, AAC 128k, faststart.
- Built on novaserver, not on the Universe render (Ra was unreachable from the seat, 2026-12-12).
