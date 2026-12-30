// Chill Bro homescreen player: several generated songs, loop, no audio files.
(() => {
  "use strict";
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
  let idx = Math.min(3,Math.max(0,+localStorage.getItem('chillBroTrack')||0)), playing = false, elapsed = 0, lastTick = 0;
  let ctx = null, master = null, timer = null, nextBar = 0, bar = 0;

  const wrap = document.createElement('div');
  wrap.innerHTML = `
  <div id="cbPlayer" style="position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:60;width:min(94vw,520px);
    border-radius:28px;padding:16px 18px 14px;color:#fff;
    background:linear-gradient(180deg,rgba(38,52,86,.88),rgba(20,26,48,.92));
    border:1px solid rgba(255,255,255,.35);box-shadow:0 22px 50px rgba(8,18,40,.35),inset 0 1px 0 rgba(255,255,255,.35);
    user-select:none;-webkit-user-select:none;transition:width .35s ease,padding .35s ease,border-radius .35s ease;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif">
    <div id="cbHead" style="display:flex;gap:14px;align-items:center">
      <div id="cbArt" style="width:74px;height:74px;border-radius:16px;flex:none;display:flex;align-items:center;justify-content:center;font-size:38px;box-shadow:inset 0 1px 0 rgba(255,255,255,.5)"></div>
      <div style="min-width:0;flex:1">
        <div id="cbLabel" style="font-size:11px;font-weight:800;letter-spacing:1.4px;color:#9fd0ff">CHILL BRO RADIO</div>
        <div id="cbTitle" style="font-size:19px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>
        <div id="cbArtist" style="font-size:14px;color:#c7d6ea"></div>
      </div>
      <button id="cbArrow" title="Expand player" style="display:none;border:none;cursor:pointer;background:rgba(255,255,255,.16);color:#fff;width:26px;height:26px;border-radius:50%;font-size:15px;line-height:1;flex:none">⌄</button>
      <button id="cbLoop" title="Loop song" style="border:none;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;width:38px;height:38px;border-radius:50%;font-size:17px">🔁</button>
    </div>
    <div id="cbSeekRow" style="display:flex;align-items:center;gap:10px;margin-top:14px;font-size:12px;color:#c7d6ea">
      <span id="cbCur">0:00</span>
      <div id="cbSeek" style="flex:1;height:6px;border-radius:99px;background:rgba(255,255,255,.25);cursor:pointer;position:relative">
        <div id="cbFill" style="height:100%;width:0%;border-radius:99px;background:#ff7ab8"></div>
      </div>
      <span id="cbDur">0:00</span>
    </div>
    <div id="cbControls" style="display:flex;justify-content:center;align-items:center;gap:26px;margin-top:8px;overflow:hidden;transition:height .35s ease,opacity .3s ease,margin .35s ease">
      <button id="cbPrev" style="border:none;background:none;color:#fff;font-size:26px;cursor:pointer">⏮</button>
      <button id="cbPlay" style="border:none;cursor:pointer;width:58px;height:58px;border-radius:50%;background:#fff;color:#16233a;font-size:24px;box-shadow:0 10px 24px rgba(0,0,0,.3)">▶</button>
      <button id="cbNext" style="border:none;background:none;color:#fff;font-size:26px;cursor:pointer">⏭</button>
    </div>
    <div id="cbVolRow" style="display:flex;align-items:center;gap:10px;margin-top:6px">
      <span style="font-size:14px">🔈</span>
      <input id="cbVol" type="range" min="0" max="100" value="80" style="flex:1;accent-color:#ff7ab8">
      <span style="font-size:14px">🔊</span>
    </div>
  </div>`;
  document.body.appendChild(wrap);
  const $ = id => document.getElementById(id);
  let loopOne = false;
  const fmt = s => Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');

  function saveState(){localStorage.setItem('chillBroTrack',idx);localStorage.setItem('chillBroVol',$('cbVol').value);localStorage.setItem('chillBroPlaying',playing?'1':'0');}
  function render() { saveState();
    const t = TRACKS[idx];
    $('cbArt').style.background = t.grad;
    $('cbArt').textContent = t.icon;
    $('cbTitle').textContent = t.title;
    $('cbArtist').textContent = t.artist + ' — Chill Bro';
    $('cbDur').textContent = fmt(t.dur);
    $('cbCur').textContent = fmt(elapsed);
    $('cbFill').style.width = (elapsed / t.dur * 100) + '%';
    $('cbPlay').textContent = playing ? '❚❚' : '▶';
    $('cbLoop').style.background = loopOne ? '#ff7ab8' : 'rgba(255,255,255,.14)';
  }
  function note(f, t, dur, vol, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.25);
  }
  function hat(t, vol) {
    const len = ctx.sampleRate * 0.04, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random()*2-1) * (1 - i/len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(master); src.start(t);
  }
  function scheduleBar(t, i) {
    const tr = TRACKS[idx], chord = tr.chords[i % 4];
    const wv = tr.wave==='sawtooth'||tr.wave==='square' ? 0.028 : 0.085;
    chord.forEach((f, j) => note(f, t + j * 0.06, tr.bar, wv, tr.wave));
    note(tr.bass[i % 4], t, tr.bar * 0.9, 0.14, 'sine');
    if (Math.random() < tr.melP) note(tr.mel[(Math.random()*tr.mel.length)|0], t + tr.bar*(0.2+Math.random()*0.55), 1.4, 0.06, 'sine');
    if (tr.melP >= 1) note(tr.mel[(Math.random()*tr.mel.length)|0], t + tr.bar*0.65, 1.0, 0.045, 'sine');
    tr.kicks.forEach(p => kick(t + p * tr.bar));
    for (let k = 0; k < tr.hats; k++) hat(t + k * tr.bar/tr.hats, k % 2 ? 0.022 : 0.038);
  }
  function scheduler() {
    const tr = TRACKS[idx];
    while (nextBar < ctx.currentTime + 0.6) { scheduleBar(nextBar, bar++); nextBar += tr.bar; }
    const now = performance.now();
    if (playing && lastTick) {
      elapsed += (now - lastTick) / 1000;
      if (elapsed >= tr.dur) {
        if (loopOne) { elapsed = 0; }
        else { select(idx + 1, true); return; }
      }
      render();
    }
    lastTick = now;
  }
  function ensureCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
      master = ctx.createGain(); master.gain.value = $('cbVol').value / 100 * 2.6;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.ratio.value = 6;
      master.connect(lp).connect(comp).connect(ctx.destination);
    }
  }
  function play() {
    ensureCtx(); ctx.resume();
    playing = true; bar = 0; nextBar = ctx.currentTime + 0.1; lastTick = performance.now();
    clearInterval(timer); scheduler(); timer = setInterval(scheduler, 300);
    render();
  }
  function pause() {
    playing = false; clearInterval(timer);
    if (ctx) ctx.suspend();
    render();
  }
  function select(i, autoplay) {
    idx = (i + TRACKS.length) % TRACKS.length;
    elapsed = 0; bar = 0;
    if (ctx) nextBar = ctx.currentTime + 0.1;
    lastTick = performance.now();
    if (autoplay || playing) play(); else render();
  }
  $('cbPlay').onclick = () => playing ? pause() : play();
  $('cbNext').onclick = () => select(idx + 1);
  $('cbPrev').onclick = () => select(idx - 1);
  $('cbLoop').onclick = () => { loopOne = !loopOne; render(); };
  $('cbVol').oninput = e => { if (master) master.gain.value = e.target.value / 100 * 2.6; };
  $('cbSeek').onclick = e => {
    const r = e.currentTarget.getBoundingClientRect();
    elapsed = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * TRACKS[idx].dur;
    render();
  };

  // Open games inside the homepage so the music keeps playing (no page change)
  document.querySelectorAll('a[href$=".html"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;z-index:55;background:#0b1c33';
      ov.innerHTML = '<button id="cbCloseGame" style="position:fixed;left:16px;top:16px;z-index:56;border:1px solid rgba(255,255,255,.9);cursor:pointer;padding:10px 16px;border-radius:999px;font-weight:800;color:#17456e;background:rgba(255,255,255,.92);box-shadow:0 8px 20px rgba(8,40,80,.18);font-family:inherit">← Chill Bro</button>'
        + '<iframe src="' + a.getAttribute('href') + '?embedded=1" style="width:100%;height:100%;border:none;display:block"></iframe>';
      document.body.appendChild(ov);
      const pl=document.getElementById('cbPlayer');pl.style.zIndex='57';
      if(a.getAttribute('href').includes('neon-breaker')){pl.style.display='none';
        ov.querySelector('#cbCloseGame').onclick=()=>{ov.remove();pl.style.display='';};return;}
      const origStyle=pl.style.cssText, origTitle=$('cbTitle').style.cssText;
      const arrow=$('cbArrow'), controls=$('cbControls');
      let expanded=false;
      // small collapsed pill top-right; click arrow to expand (click only, no hover)
      pl.style.width='190px';pl.style.padding='7px 12px';pl.style.bottom='auto';pl.style.top='14px';pl.style.left='auto';pl.style.right='14px';pl.style.transform='none';pl.style.borderRadius='999px';
      ['cbArt','cbSeekRow','cbVolRow','cbLoop','cbLabel','cbArtist'].forEach(id=>document.getElementById(id).style.display='none');
      $('cbTitle').style.fontSize='13px';
      controls.style.height='0px';controls.style.opacity='0';controls.style.marginTop='0px';controls.style.pointerEvents='none';
      arrow.style.display='block';arrow.textContent='⌄';
      arrow.onclick=()=>{
        expanded=!expanded;
        arrow.textContent=expanded?'⌃':'⌄';
        pl.style.width=expanded?'250px':'190px';
        pl.style.borderRadius=expanded?'24px':'999px';
        pl.style.padding=expanded?'10px 14px 6px':'7px 12px';
        $('cbTitle').style.fontSize=expanded?'16px':'13px';
        controls.style.height=expanded?'62px':'0px';
        controls.style.opacity=expanded?'1':'0';
        controls.style.marginTop=expanded?'6px':'0px';
        controls.style.pointerEvents=expanded?'auto':'none';
      };
      ov.querySelector('#cbCloseGame').onclick = () => { ov.remove();
        pl.style.cssText=origStyle; $('cbTitle').style.cssText=origTitle;
        arrow.style.display='none'; arrow.onclick=null;
        controls.style.height='';controls.style.opacity='';controls.style.marginTop='8px';controls.style.pointerEvents='';
        ['cbArt','cbSeekRow','cbVolRow','cbLoop','cbLabel','cbArtist'].forEach(id=>document.getElementById(id).style.display='');
        document.getElementById('cbArt').style.display='flex'; };
    });
  });
  $('cbVol').value = localStorage.getItem('chillBroVol') || 80;
  render();
})();
