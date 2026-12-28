// Chill Bro built-in music: generated lofi loop, no audio files, no lag.
(() => {
  "use strict";
  const btn = document.createElement('button');
  btn.id = 'musicBtn';
  btn.textContent = '♪ Music OFF';
  btn.style.cssText = 'position:fixed;right:18px;top:64px;z-index:50;border:1px solid rgba(255,255,255,.9);cursor:pointer;padding:10px 15px;border-radius:999px;font-weight:800;color:#17456e;background:rgba(255,255,255,.85);box-shadow:0 8px 20px rgba(8,40,80,.12),inset 0 1px 0 #fff;font-family:inherit;font-size:14px';
  document.body.appendChild(btn);

  let ctx = null, master = null, timer = null, nextBar = 0, bar = 0, playing = false;
  // Am7 - Fmaj7 - Cmaj7 - G6 (frequencies)
  const CHORDS = [
    [220.00, 261.63, 329.63, 392.00],
    [174.61, 220.00, 261.63, 329.63],
    [196.00, 261.63, 329.63, 493.88],
    [196.00, 246.94, 293.66, 329.63]
  ];
  const BASS = [110.00, 87.31, 130.81, 98.00];
  const BAR = 3.2; // seconds per chord, slow and chill

  function note(freq, t, dur, vol, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.25);
  }
  function hat(t, vol) {
    const len = ctx.sampleRate * 0.04;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(master); src.start(t);
  }
  function scheduleBar(t, idx) {
    const chord = CHORDS[idx % 4];
    chord.forEach((f, i) => note(f, t + i * 0.06, BAR, 0.085, 'triangle'));
    note(BASS[idx % 4], t, BAR * 0.9, 0.14, 'sine');
    // gentle melody sparkle, pentatonic-ish
    const mel = [440, 523.25, 587.33, 659.25, 783.99];
    if (Math.random() < 0.85) note(mel[(Math.random() * mel.length) | 0], t + BAR * (0.25 + Math.random() * 0.5), 1.4, 0.06, 'sine');
    kick(t); kick(t + BAR / 2);
    for (let i = 0; i < 8; i++) hat(t + i * BAR / 8, i % 2 ? 0.022 : 0.038);
  }
  function scheduler() {
    while (nextBar < ctx.currentTime + 0.6) {
      scheduleBar(nextBar, bar++);
      nextBar += BAR;
    }
  }
  function start() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 3200;
      master = ctx.createGain(); master.gain.value = 1.6;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.ratio.value = 6;
      master.connect(lp).connect(comp).connect(ctx.destination);
    }
    ctx.resume();
    playing = true; bar = 0; nextBar = ctx.currentTime + 0.1;
    scheduler();
    timer = setInterval(scheduler, 400);
    btn.textContent = '♪ Music ON';
    btn.style.background = 'linear-gradient(180deg,#54b8ff,#1f8fe0)';
    btn.style.color = '#fff';
    localStorage.setItem('chillBroMusic', '1');
  }
  function stop() {
    playing = false;
    clearInterval(timer);
    if (ctx) ctx.suspend();
    btn.textContent = '♪ Music OFF';
    btn.style.background = 'rgba(255,255,255,.85)';
    btn.style.color = '#17456e';
    localStorage.setItem('chillBroMusic', '0');
  }
  btn.addEventListener('click', () => playing ? stop() : start());
  // If user had music on last visit, start on first interaction (browser autoplay rule)
  if (localStorage.getItem('chillBroMusic') === '1') {
    btn.textContent = '♪ Music ON';
    const once = () => { if (!playing) start(); document.removeEventListener('pointerdown', once); };
    document.addEventListener('pointerdown', once);
  }
})();
