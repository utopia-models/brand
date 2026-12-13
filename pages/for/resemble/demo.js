/* Eagle Live, in the browser: the caller's line goes in, an answer card comes out.
   Production (docs/features/eagle-live/architecture.md in utopia-models/fleet): call-stt -> Eagle Live server -> calls-copilot (Claude Haiku 5.5)
   -> card {asked, say, next} over a WebSocket, at most one card per 1.5 s. Here the call brief is matched in the page, so it runs
   with no login, no key and no server. Speech in: the browser's SpeechRecognition where it exists. Voice out: the browser's
   speechSynthesis, standing where Resemble TTS sits in agent mode. */

const CARD_GAP_MS = 1500;

// The call brief: what Tyler knows going into a call with Resemble. Each entry: words that point at it, and the card.
const BRIEF = [
  { keys: ['what', 'eagle live', 'do', 'product', 'build'],
    card: { asked: 'What Eagle Live is', say: 'A live call copilot: it hears both sides of the call and puts the answer on screen in under two seconds.', next: 'Which of your customers run live calls where an answer on screen would help?' } },
  { keys: ['fast', 'latency', 'speed', 'seconds', 'quick', 'slow'],
    card: { asked: 'How fast it is', say: 'Speech to text runs about 220 ms behind the speaker; question to card is under two seconds end to end.', next: 'What latency budget do your streaming voices hit for first audio?' } },
  { keys: ['resemble', 'voice', 'clone', 'cloning', 'tts', 'speak', 'synthetic'],
    card: { asked: 'Where Resemble fits', say: 'In agent mode the reply text goes to Resemble streaming TTS, so the agent speaks in a cloned voice the client owns.', next: 'Is streaming TTS with a custom clone on the startup program tier?' } },
  { keys: ['detect', 'deepfake', 'fraud', 'security', 'spoof', 'fake', 'real'],
    card: { asked: 'Voice security', say: 'Resemble Detect would score the caller audio on the way in, so a synthetic caller gets flagged before the agent acts.', next: 'What false-positive rate does Detect run at on phone audio?' } },
  { keys: ['gpu', 'hardware', 'run', 'host', 'server', 'cpu', 'cloud'],
    card: { asked: 'Where it runs', say: 'On one Ryzen box with no GPU: LiveKit, sherpa-onnx speech recognition and the Eagle Live server, flat cost.', next: 'Would your API run beside that, or do you prefer a hosted call path?' } },
  { keys: ['model', 'llm', 'claude', 'ai', 'brain', 'gpt'],
    card: { asked: 'Which model answers', say: 'Claude Haiku 5.5, one warm process, with the call brief loaded before the call starts.', next: 'Do you pair your voices with a specific LLM for your own agents?' } },
  { keys: ['price', 'cost', 'pay', 'pricing', 'charge', 'much'],
    card: { asked: 'Pricing', say: 'We build voice agents for clients on their hardware; the copilot is part of that build. Happy to walk through numbers on a call.', next: 'How is the Builder\'s Grant credit applied, per character or per minute?' } },
  { keys: ['customer', 'client', 'who', 'use', 'case', 'users'],
    card: { asked: 'Who uses it', say: 'Founders and sales teams on live calls, and the voice agents we build for clients.', next: 'Which of your startup-program companies are building voice agents now?' } },
  { keys: ['open', 'source', 'github', 'code', 'eagle eye'],
    card: { asked: 'Open source', say: 'Eagle Eye, our pipeline for leads and accounts, is Apache-2.0 at eagleeye.sh.', next: 'Do you list open-source integrations in your docs?' } },
  { keys: ['next', 'step', 'meet', 'call', 'time', 'talk'],
    card: { asked: 'Next step', say: 'Pick a time at utopiamodels.ai/call and I will show it on a real call.', next: 'Who else at Resemble should join?' } },
];

const SAMPLE = [
  ['them', 'Thanks for jumping on. So what does Eagle Live actually do?'],
  ['me', 'It listens to both sides of a call.'],
  ['them', 'How fast is it from my question to your answer?'],
  ['them', 'And where would Resemble voice cloning plug in?'],
  ['me', 'Two places, I will show you.'],
  ['them', 'Could Detect catch a deepfake caller before the agent acts?'],
  ['them', 'Great. What is the next step?'],
];

const WH = /^(what|how|why|where|when|who|which|can|could|would|is|are|do|does|did|will|should)\b/i;
const isQuestion = (t) => /\?\s*$/.test(t) || WH.test(t.trim());
const words = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');

export function answer(text) {
  const w = ' ' + words(text) + ' ';
  let best = null, score = 0;
  for (const b of BRIEF) {
    const s = b.keys.reduce((n, k) => n + (w.includes(' ' + k + ' ') ? k.split(' ').length : 0), 0);
    if (s > score) { best = b; score = s; }
  }
  return best ? best.card : { asked: text.replace(/\?$/, ''), say: 'Not in this call\'s brief; in production Claude answers from the brief and the transcript.', next: 'Can you say more about what you need there?' };
}

export function mount(el) {
  el.innerHTML = `
  <div class="el-demo">
    <div class="el-bar"><span class="el-dot" id="el-dot"></span><span id="el-state">LISTENING (browser)</span><span class="el-ms" id="el-ms"></span></div>
    <div class="el-cols">
      <div class="el-feed" id="el-feed" aria-live="polite"></div>
      <div class="el-cards" id="el-cards" aria-live="polite"><p class="el-hint">Answer cards land here.</p></div>
    </div>
    <form class="el-in" id="el-form">
      <input id="el-text" autocomplete="off" placeholder="Type what the caller says, e.g. Where does voice cloning plug in?">
      <button type="submit" class="el-btn">Send line</button>
      <button type="button" class="el-btn" id="el-mic">Speak</button>
      <button type="button" class="el-btn el-solid" id="el-play">Play a sample call</button>
    </form>
    <p class="el-note">Runs in your browser: no login, no key, no server. Production Eagle Live sends the question to Claude Haiku 5.5 with the call brief; here the brief is matched in the page. "Say it" uses your browser's voice, the slot Resemble TTS fills in agent mode.</p>
  </div>`;
  const feed = el.querySelector('#el-feed'), cards = el.querySelector('#el-cards'), ms = el.querySelector('#el-ms');
  let lastCard = 0, queue = Promise.resolve();

  const line = (who, text) => {
    const p = document.createElement('p'); p.className = 'el-line el-' + who;
    p.innerHTML = `<b>${who === 'them' ? 'THEM' : 'ME'}</b> `; p.append(text);
    feed.append(p); feed.scrollTop = feed.scrollHeight;
  };
  const card = (c, t0) => {
    el.querySelector('.el-hint')?.remove();
    const d = document.createElement('div'); d.className = 'el-card';
    for (const [k, label] of [['asked', 'They asked'], ['say', 'Say'], ['next', 'Ask next']]) {
      const r = document.createElement('p'); r.innerHTML = `<span>${label}</span>`; r.append(c[k]); d.append(r);
    }
    const b = document.createElement('button'); b.className = 'el-btn el-say'; b.textContent = 'Say it';
    b.onclick = () => { if ('speechSynthesis' in window) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(c.say)); } };
    d.append(b); cards.prepend(d);
    while (cards.children.length > 4) cards.lastChild.remove();
    ms.textContent = `question to card: ${Math.round(performance.now() - t0)} ms`;
  };
  const hear = (who, text) => {
    text = text.trim(); if (!text) return;
    line(who, text);
    if (who !== 'them' || !isQuestion(text)) return;
    const t0 = performance.now();
    queue = queue.then(async () => {
      const wait = lastCard + CARD_GAP_MS - performance.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      card(answer(text), t0); lastCard = performance.now();
    });
  };

  el.querySelector('#el-form').onsubmit = (e) => { e.preventDefault(); const i = el.querySelector('#el-text'); hear('them', i.value); i.value = ''; };
  el.querySelector('#el-play').onclick = async (e) => {
    e.target.disabled = true;
    for (const [who, t] of SAMPLE) { hear(who, t); await new Promise((r) => setTimeout(r, 2200)); }
    e.target.disabled = false;
  };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = el.querySelector('#el-mic');
  if (!SR) { mic.disabled = true; mic.title = 'This browser has no speech recognition; type the line instead.'; }
  else mic.onclick = () => {
    const r = new SR(); r.lang = 'en-US'; r.interimResults = false;
    el.querySelector('#el-state').textContent = 'LISTENING (mic)'; mic.disabled = true;
    r.onresult = (ev) => hear('them', ev.results[0][0].transcript + (isQuestion(ev.results[0][0].transcript) ? '' : '?'));
    r.onend = () => { mic.disabled = false; el.querySelector('#el-state').textContent = 'LISTENING (browser)'; };
    r.start();
  };
  return { hear };
}
