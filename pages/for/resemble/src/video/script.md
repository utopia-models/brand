# Eagle Live x Resemble AI: the two places Resemble plugs in

[look] B: 480x270 rectangle bottom right, no subtitles (catalog universe-videos spec.look)
[for] David Bloomquist, Resemble AI startup program (a partner, not a job lead). Ledger asks 9728, 9729; prompter order card C:e25abc77 (ask 9732), item 1.
[diagram] pages/for/resemble/src/diagram.d2 (D2 + ELK, official Google Cloud icons); the reveal per beat is src/video/beats.json

## Hook
David, this is the ninety-second version of what Utopia Models builds, and the two places Resemble fits into it.
Everything you see here is live at the link with this video.

## Diagram
[reveal] caller + LiveKit room on "LiveKit"; Pipecat + call-stt on "sherpa-onnx"; server + calls-copilot on "Claude Haiku"; overlay on "card"; Resemble TTS on "plug-in two"; Resemble Detect on "plug-in one"
A caller's audio comes into a LiveKit room on our own server.
A Pipecat agent finds the end of each turn, and sherpa-onnx writes the line about two hundred and twenty milliseconds behind the speaker.
The Eagle Live server sends the question and the call brief to one warm Claude Haiku process.
In copilot mode, the answer lands as a card on my screen in under two seconds. That is the demo in the corner.
In agent mode, the same reply goes to Resemble's streaming text to speech, in a cloned voice the client owns, and streams back into the call. That is plug-in two.
Plug-in one sits on the way in. Resemble Detect scores the caller's audio, so a synthetic caller gets flagged before the agent acts.

## Claim
[source] https://github.com/utopia-models/fleet/blob/main/docs/features/video-specs/universe-technical/v01/facts.md
Speech recognition runs on one Ryzen CPU with no GPU in the path.
So the voice is where the quality is won, and that is Resemble's part.

## Close
The demo runs in your browser with no login. Try it at the link, and if it fits your startup program, pick a time and I will show it on a real call.
