// Chill Bro built-in music: generated lofi loop, no audio files, no lag.
(() => {
  "use strict";
  if (new URLSearchParams(location.search).has("embedded")) return; // homepage player handles music
  const btn = document.createElement('button');
  btn.id = 'musicBtn';
  btn.textContent = '♪ Music OFF';
  btn.style.cssText = 'position:fixed;right:18px;top:64px;z-index:50;border:1px solid rgba(255,255,255,.9);cursor:pointer;padding:10px 15px;border-radius:999px;font-weight:800;color:#17456e;background:rgba(255,255,255,.85);box-shadow:0 8px 20px rgba(8,40,80,.12),inset 0 1px 0 #fff;font-family:inherit;font-size:14px';
  document.body.appendChild(btn);

  let ctx = null, master = null, timer = null, nextBar = 0, bar = 0, playing = false;
  // Same songs/settings as the homepage player
  const TRACKS = [
    { title:'Chill Bro Theme', artist:'Lando', icon:'🫧', grad:'linear-gradient(135deg,#54b8ff,#8b5cf6)', bar:3.2, dur:64,
      chords:[[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,261.63,329.63,493.88],[196,246.94,293.66,329.63]],
      bass:[110,87.31,130.81,98], mel:[440,523.25,587.33,659.25,783.99], wave:'triangle', kicks:[0,.5], hats:8, melP:.85 },
    { title:'Sunset Drive', artist:'Lando', icon:'🌇', grad:'linear-gradient(135deg,#ffb35c,#ff6fb3)', bar:2.8, dur:56,
      chords:[[261.63,329.63,392,493.88],[220,261.63,329.63,392],[174.61,220,261.63,349.23],[196,246.94,293.66,392]],
      bass:[130.81,110,87.31,98], mel:[523.25,587.33,659.25,783.99,880], wave:'sawtooth', kicks:[0,.25,.5,.75], hats:16, melP:.95 },
    { title:'Midnight Garden', artist:'Lando', icon:'🌙', grad:'linear-gradient(135deg,#2c2a55,#3ecf6e)', bar:3.8, dur:76,
      chords:[[196,246.94,293.66,370],[164.81,196,246.94,293.66],[146.83,220,261.63,329.63],[164.81,207.65,246.94,329.63]],
      bass:[98,82.41,73.42,82.41], mel:[392,440,493.88,587.33,659.25], wave:'sine', kicks:[0], hats:4, melP:.55 },
    { title:'Bubble Sky', artist:'Lando', icon:'☁️', grad:'linear-gradient(135deg,#7fd4ff,#b5f0c0)', bar:2.5, dur:50,
      chords:[[293.66,369.99,440,554.37],[246.94,293.66,369.99,440],[220,277.18,329.63,440],[246.94,311.13,369.99,493.88]],
      bass:[146.83,123.47,110,123.47], mel:[587.33,659.25,739.99,880,987.77], wave:'square', kicks:[0,.375,.5,.875], hats:12, melP:1 }
  ];
  const track = TRACKS[Math.min(3,Math.max(0,+localStorage.getItem('chillBroTrack')||0))];
  const CHORDS = track.chords, BASS = track.bass, BAR = track.bar;
  btn.textContent = '♪ ' + track.title + ' OFF';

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
    const wv = track.wave==='sawtooth'||track.wave==='square' ? 0.028 : 0.085;
    chord.forEach((f, i) => note(f, t + i * 0.06, BAR, wv, track.wave));
    note(BASS[idx % 4], t, BAR * 0.9, 0.14, 'sine');
    // gentle melody sparkle, pentatonic-ish
    const mel = track.mel;
    if (Math.random() < track.melP) note(mel[(Math.random() * mel.length) | 0], t + BAR * (0.2 + Math.random() * 0.55), 1.4, 0.06, 'sine');
    track.kicks.forEach(p2 => kick(t + p2 * BAR));
    for (let i = 0; i < track.hats; i++) hat(t + i * BAR / track.hats, i % 2 ? 0.022 : 0.038);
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
      master = ctx.createGain(); master.gain.value = (localStorage.getItem('chillBroVol')||80) / 100 * 2.6;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.ratio.value = 6;
      master.connect(lp).connect(comp).connect(ctx.destination);
    }
    ctx.resume();
    playing = true; bar = 0; nextBar = ctx.currentTime + 0.1;
    scheduler();
    timer = setInterval(scheduler, 400);
    btn.textContent = '♪ ' + track.title + ' ON';
    btn.style.background = 'linear-gradient(180deg,#54b8ff,#1f8fe0)';
    btn.style.color = '#fff';
    localStorage.setItem('chillBroMusic', '1');localStorage.setItem('chillBroPlaying','1');
  }
  function stop() {
    playing = false;
    clearInterval(timer);
    if (ctx) ctx.suspend();
    btn.textContent = '♪ ' + track.title + ' OFF';
    btn.style.background = 'rgba(255,255,255,.85)';
    btn.style.color = '#17456e';
    localStorage.setItem('chillBroMusic', '0');localStorage.setItem('chillBroPlaying','0');
  }
  let armed = false;
  btn.addEventListener('click', () => {
    if (armed) { armed = false; return; } // first click already started it via pointerdown
    playing ? stop() : start();
  });
  // If user had music on last visit, start on first interaction (browser autoplay rule)
  if (localStorage.getItem('chillBroMusic') === '1') {
    btn.textContent = '♪ ' + track.title + ' ON';
    armed = true;
    const once = () => { if (!playing) start(); armed = true; setTimeout(()=>armed=false,50); document.removeEventListener('pointerdown', once); };
    document.addEventListener('pointerdown', once);
  }
})();
