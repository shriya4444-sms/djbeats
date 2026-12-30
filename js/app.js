/* Renders content.js into the page and wires up motion, player, filters and overlays. */
(function () {
  const D = window.DJS, W = window.Waves, reduced = W.reduced;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = v => /^(https?:|mailto:|assets\/|\.\/)/.test(v || '') ? esc(v) : '';
  const link = (href, text, cls = '') => url(href) ? `<a class="${cls}" href="${url(href)}" target="_blank" rel="noopener">${esc(text)}</a>` : '';
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- images: real file if given, labelled placeholder otherwise ---------- */
  let seed = 0;
  function placeholder(label) {
    const s = ++seed, lines = Array.from({ length: 9 }, (_, i) => {
      const y = 300 + i * 14, a = 40 + (s * 13 + i * 7) % 80;
      return `<path d="M-20 ${y}C160 ${y - a} 260 ${y + a} 420 ${y}S700 ${y - a} 820 ${y}" fill="none" stroke="${i % 3 ? '#2f6bff' : '#a9d8ff'}" stroke-opacity=".45"/>`;
    }).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx="${20 + (s * 37) % 60}%" cy="${20 + (s * 23) % 50}%" r="90%"><stop stop-color="#16348f"/><stop offset=".55" stop-color="#071233"/><stop offset="1" stop-color="#02040c"/></radialGradient></defs><rect width="800" height="600" fill="url(#g)"/>${lines}<g font-family="sans-serif" text-anchor="middle" fill="#eef3ff"><text x="400" y="250" font-size="30">${esc(label)}</text><text x="400" y="286" font-size="20" fill-opacity=".65">placeholder image</text></g></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }
  const src = (path, label) => url(path) || placeholder(label);
  const img = (path, label, alt) => `<img loading="lazy" decoding="async" src="${src(path, label)}" alt="${esc(alt || label + (path ? '' : ' (placeholder)'))}">`;
  const art = (path, label, alt) => `<div class="art">${img(path, label, alt)}</div>`;
  const video = (v, label) => url(v)
    ? (/\.(mp4|webm)$/i.test(v) ? `<div class="video"><video controls preload="none" src="${url(v)}"></video></div>` : `<p>${link(v, 'Watch the video', 'btn ghost')}</p>`)
    : `<div class="video">${esc(label)}: video not added yet</div>`;
  const fmtDate = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(d.length === 10 ? d + 'T12:00' : d).toLocaleDateString('en-GB', o);

  const today = new Date();
  const past = D.events.filter(e => new Date(e.date) < today).sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = D.events.filter(e => new Date(e.date) >= today).sort((a, b) => a.date.localeCompare(b.date));
  const track = id => D.tracks.find(t => t.id === id) || D.tracks[0];
  const motm = [...D.musicianOfTheMonth].sort((a, b) => (b.year - a.year) || (b.month - a.month))
    .find(m => new Date(m.year, m.month - 1, 1) <= today) || D.musicianOfTheMonth[0];
  const monthName = new Date(motm.year, motm.month - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  /* ---------- dialogs and scrolling ---------- */
  let lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ lerp: .09, anchors: false });
    if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  function openDialog(d) { if (!d.open) d.showModal(); d.scrollTop = 0; lenis && lenis.stop(); document.documentElement.style.overflow = 'hidden'; }
  $$('dialog').forEach(d => {
    d.addEventListener('close', () => { if (!$('dialog[open]')) { lenis && lenis.start(); document.documentElement.style.overflow = ''; } });
    d.addEventListener('click', e => { if (e.target.closest('[data-close]') || (e.target === d && d.id === 'sheet')) d.close(); });
  });
  const sheet = html => { $('#sheetBody').innerHTML = html; openDialog($('#sheet')); };
  function goTo(id) {
    const el = document.getElementById(id); if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.6 }); else el.scrollIntoView();
    el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault(); const d = a.closest('dialog'); d && d.close();
    $('#menu').classList.remove('open'); $('.menu-btn').setAttribute('aria-expanded', 'false');
    goTo(a.getAttribute('href').slice(1));
  });
  $('.menu-btn').onclick = e => e.currentTarget.setAttribute('aria-expanded', $('#menu').classList.toggle('open'));

  /* ---------- audio ---------- */
  const audio = new Audio(); audio.preload = 'none';
  const cache = {}; let current = D.tracks.find(t => t.featured) || D.tracks[0];
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const peaks = (id, n) => { let x = hash(id); return Array.from({ length: n }, (_, i) => { x = (x * 1103515245 + 12345) >>> 0; return .2 + .8 * ((x >>> 16) % 100 / 100) * (.55 + .45 * Math.sin(i / n * Math.PI)); }); };
  function tone(id) { /* builds a soft 24 s chord loop as a WAV, so the player works with no audio files */
    if (cache[id]) return cache[id];
    const rate = 11025, secs = 24, n = rate * secs, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
    const root = [110, 123.47, 130.81, 146.83, 164.81, 98, 116.54][hash(id) % 7], chords = [[1, 1.5, 2.5], [.8909, 1.335, 2.245], [.6674, 1.682, 2], [.7492, 1.122, 1.888]];
    for (let i = 0; i < n; i++) {
      const t = i / rate, ch = chords[(t / 6 | 0) % 4], local = t % 6, env = Math.min(local / 1.2, 1, (6 - local) / 1.2);
      const pluck = Math.exp(-(t % .75) * 6) * Math.sin(2 * Math.PI * root * ch[(t / .75 | 0) % 3] * 2 * t) * .3;
      const pad = ch.reduce((a, m) => a + Math.sin(2 * Math.PI * root * m * t), 0) / 3;
      v.setInt16(44 + i * 2, (pad * .55 + pluck) * env * 9000, true);
    }
    return cache[id] = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  const clock = s => isFinite(s) ? `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}` : '0:00';
  function load(t) { current = t; audio.src = url(t.audioUrl) || tone(t.id); audio.dataset.id = t.id; }
  function toggle(id) {
    const t = id ? track(id) : current;
    if (audio.dataset.id !== t.id) load(t); else if (!audio.paused) return audio.pause();
    audio.play().catch(() => { $('#miniArtist').textContent = 'Could not play this file. Check the audio link.'; });
    sync();
  }
  const progress = () => audio.duration ? audio.currentTime / audio.duration : 0;
  function sync() {
    const playing = !audio.paused;
    $('#miniTitle').textContent = current.title; $('#miniArtist').textContent = current.artist + (current.audioUrl ? '' : ' (placeholder tone)');
    $$('[data-play]').forEach(b => {
      const on = playing && (b.dataset.play || current.id) === current.id;
      if (b.classList.contains('icon')) b.innerHTML = on ? '&#10074;&#10074;' : '&#9654;'; else b.textContent = on ? 'Pause' : b.dataset.label;
      b.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + track(b.dataset.play || current.id).title);
    });
    $('#miniPlay').innerHTML = playing ? '&#10074;&#10074;' : '&#9654;'; $('#miniPlay').setAttribute('aria-label', playing ? 'Pause' : 'Play');
    $$('.tracks li').forEach(li => li.classList.toggle('on', li.dataset.id === current.id));
    renderPlayerText();
  }
  ['play', 'pause', 'ended'].forEach(ev => audio.addEventListener(ev, sync));
  audio.addEventListener('timeupdate', () => { $('#seek').value = progress() * 1000; $('#miniTime').textContent = clock(audio.currentTime); if (reduced) drawPlayer(); });
  $('#miniPlay').onclick = () => toggle();
  $('#seek').oninput = e => { if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; };
  document.addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (b) toggle(b.dataset.play || undefined); });

  /* ---------- home ---------- */
  const latest = current;
  $('#nowPlaying').innerHTML = `${art(latest.cover, 'Cover art', latest.title + ' cover')}<div><small>Now playing</small><strong>${esc(latest.title)}</strong><span class="muted">${esc(latest.artist)}</span></div>
    <button class="btn" data-play="${esc(latest.id)}" data-label="Play track">Play track</button>${link(D.settings.featuredReel, 'Watch the Reel on Instagram')}`;
  const evButton = e => `<button class="ev" data-event="${esc(e.slug)}">${art(e.coverImage, e.title)}<h3>${esc(e.title)}</h3><p class="muted">${fmtDate(e.date)}, ${esc(e.venue)}</p></button>`;
  const featured = [...upcoming, ...[...past].reverse()].sort((a, b) => !!b.featured - !!a.featured).slice(0, 3);
  $('#featured').innerHTML = featured.map(evButton).join('');
  $('#strip').innerHTML = [...past].reverse().filter(e => e.highlights.length).map(e => `<figure>${art(e.coverImage, e.title)}<figcaption>${esc(e.highlights[0])}. ${esc(e.title)}, ${e.date.slice(0, 4)}</figcaption></figure>`).join('');
  $$('[data-strip]').forEach(b => b.onclick = () => $('#strip').scrollBy({ left: b.dataset.strip * $('#strip figure').offsetWidth, behavior: reduced ? 'auto' : 'smooth' }));

  $('#motm').innerHTML = `<div class="portrait"><canvas aria-hidden="true"></canvas>${art(motm.photo, 'Portrait', motm.artist + ', ' + motm.role)}</div>
    <div><p class="motm-month">Musician of the Month, ${monthName}</p><h2>${esc(motm.artist)}</h2><p class="muted">${esc(motm.role)}, ${esc(motm.genre)}</p>
    <blockquote>&ldquo;${esc(motm.quote)}&rdquo;</blockquote><p>${esc(motm.bio)}</p>
    <div class="actions"><button class="btn" data-play="${esc(motm.trackId)}" data-label="Listen to their sound">Listen to their sound</button>${link(motm.socialLink, 'Follow on Instagram', 'btn ghost')}</div></div>`;
  W.portraitWave($('#motm canvas'), $('#motm .portrait'));

  /* ---------- about ---------- */
  $('#milestones').innerHTML = D.milestones.map(m => `<li><b>${esc(m.year)}</b><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p></li>`).join('');
  $('#team').innerHTML = D.team.map(m => `<article>${art(m.photo, 'Team photo', m.role + ' portrait')}<h3>${esc(m.name)}</h3><p class="muted">${esc(m.role)}, ${esc(m.instrument)}</p><p>&ldquo;${esc(m.quote)}&rdquo;</p></article>`).join('');
  const spineD = 'M30 0 ' + Array.from({ length: 40 }, (_, i) => `Q${i % 2 ? 30 - (8 + i % 5 * 4) : 30 + (8 + i % 5 * 4)} ${i * 25 + 12.5} 30 ${(i + 1) * 25}`).join(' ');
  $$('.spine path').forEach(p => p.setAttribute('d', spineD));

  /* ---------- events ---------- */
  $('#timeline').innerHTML = past.map((e, i) => `<li class="node" data-year="${e.date.slice(0, 4)}"><button aria-expanded="false" aria-controls="more${i}">
    <time datetime="${e.date}">${fmtDate(e.date)}</time><h3>${esc(e.title)}</h3><span class="muted">${esc(e.category)}</span>${art(e.coverImage, e.title)}</button>
    <div class="more" id="more${i}"><p>${esc(e.description)}</p><button class="btn ghost" data-event="${esc(e.slug)}">Open event</button></div></li>`).join('');
  $('#timeline').addEventListener('click', e => {
    const b = e.target.closest('.node>button'); if (!b) return;
    const open = !b.parentNode.classList.contains('open');
    $$('.node').forEach(n => { n.classList.remove('open'); n.firstElementChild.setAttribute('aria-expanded', 'false'); });
    b.parentNode.classList.toggle('open', open); b.setAttribute('aria-expanded', open); $('.track-clip').scrollLeft = 0;
    if (window.ScrollTrigger && !$('.past').classList.contains('horizontal')) ScrollTrigger.refresh();
  });
  $('#yearNow').textContent = past[0]?.date.slice(0, 4) || '';
  if (!('IntersectionObserver' in window)) {} else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && !$('.past').classList.contains('horizontal')) $('#yearNow').textContent = en.target.dataset.year; }), { rootMargin: '-35% 0px -55% 0px' });
    $$('.node').forEach(n => io.observe(n));
  }
  function eventDetail(slug) {
    const e = D.events.find(x => x.slug === slug); if (!e) return;
    sheet(`<h2>${esc(e.title)}</h2><p class="muted">${fmtDate(e.date)}, ${esc(e.venue)}, ${esc(e.category)}</p><div class="hero-media">${img(e.coverImage, e.title)}</div><p>${esc(e.description)}</p>
      <h3>Artists</h3><p>${e.artists.map(esc).join(', ')}</p>
      ${e.highlights.length ? `<h3>Highlights</h3><ul>${e.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
      ${e.gallery ? `<h3>Photos</h3><div class="thumbs">${Array.from({ length: e.gallery.length || e.gallery }, (_, i) => `<div>${img(e.gallery[i], 'Photo ' + (i + 1), e.title + ' photo ' + (i + 1))}</div>`).join('')}</div><h3>Video</h3>${video(e.videoUrl, e.title)}` : ''}`);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-event]'); if (b) eventDetail(b.dataset.event); });

  const CATS = ['Intra Beats', 'Open Mic', 'Jamming Sessions', 'Outdoor Events', 'Collaborations'];
  function chips(el, names, pick) {
    el.innerHTML = names.map((n, i) => `<button aria-pressed="${!i}">${esc(n)}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); pick(b.textContent); window.ScrollTrigger && ScrollTrigger.refresh(); };
    pick(names[0]);
  }
  function countdown() {
    $$('[data-when]').forEach(el => {
      const s = Math.max(0, (new Date(el.dataset.when) - Date.now()) / 1000);
      el.textContent = s ? `${s / 86400 | 0} days ${s / 3600 % 24 | 0} h ${s / 60 % 60 | 0} min ${s % 60 | 0} s to go` : 'Happening now';
    });
  }
  chips($('#eventFilters'), ['All', ...CATS], cat => {
    const list = upcoming.filter(e => cat === 'All' || e.category === cat);
    $('#upList').innerHTML = list.map(e => `<li><p class="date">${fmtDate(e.date, { day: '2-digit' })}<small>${fmtDate(e.date, { month: 'long', year: 'numeric' })}</small></p>
      <div><h3>${esc(e.title)}</h3><p class="muted">${esc(e.venue)}, ${esc(e.category)}</p><p class="countdown" data-when="${e.date}"></p></div><button class="btn ghost" data-event="${esc(e.slug)}">See details</button></li>`).join('')
      || '<li><p>Nothing scheduled here yet. Try another category.</p></li>';
    countdown();
  });
  setInterval(() => { if (!$('#upcoming').hidden) countdown(); }, 1000);
  $$('[data-mode]').forEach(b => b.onclick = () => {
    $$('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#past').hidden = b.dataset.mode !== 'past'; $('#upcoming').hidden = b.dataset.mode !== 'upcoming';
    countdown(); window.ScrollTrigger && ScrollTrigger.refresh();
  });

  /* ---------- competitions ---------- */
  const A = D.achievements, place = p => ['', 'First place', 'Second place', 'Third place'][p] || 'Finalist';
  const counters = [['total wins', A.filter(a => a.position === 1).length], ['podiums', A.filter(a => a.position <= 3).length], ['years active', today.getFullYear() - D.settings.foundingYear]];
  $('#counters').innerHTML = counters.map(([l, v]) => `<div><dt>${l}</dt><dd data-count="${v}">${v}</dd></div>`).join('');
  const card = (a, i) => `<button class="ach" data-ach="${i}">${art(a.image, 'Trophy or certificate', a.competition + ' trophy or certificate')}<p class="pos">${place(a.position)}</p><h3>${esc(a.competition)}</h3><p>${esc(a.team)}, ${esc(a.category)}</p><p class="muted">${esc(a.organiser)}, ${a.year}</p></button>`;
  $('#hof').innerHTML = A.map((a, i) => a.hallOfFame ? card(a, i) : '').join('');
  $('#achievements').innerHTML = A.map((a, i) => [a, i]).sort((x, y) => y[0].year - x[0].year).map(([a, i]) => card(a, i)).join('');
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ach]'); if (!b) return; const a = A[b.dataset.ach];
    sheet(`<h2>${esc(a.competition)}</h2><p class="pos">${place(a.position)}, ${a.year}</p><p class="muted">${esc(a.team)}, ${esc(a.category)}. Organised by ${esc(a.organiser)}.</p><div class="hero-media">${img(a.image, 'Trophy or certificate')}</div>
      <h3>Photos</h3><div class="thumbs">${[1, 2, 3].map(i => `<div>${img('', 'Photo ' + i, a.competition + ' photo ' + i)}</div>`).join('')}</div><h3>Performance</h3>${video(a.videoUrl, a.competition)}`);
  });

  /* ---------- gallery and lightbox ---------- */
  const G = D.gallery.map(g => ({ ...g, src: src(g.image, g.title) }));
  const tile = (g, i) => `<button data-photo="${i}" aria-label="Open ${esc(g.title)}"><img loading="lazy" src="${g.src}" alt="${esc(g.title)}, ${esc(g.category)}"></button>`;
  const order = [1, 2, 3, 4, 0, 5, 6, 7, 8];
  $('#mosaic').innerHTML = order.map(i => G[i % G.length] && tile(G[i % G.length], i % G.length)).join('');
  let shown = G.map((_, i) => i), at = 0;
  chips($('#galleryFilters'), ['All', 'Live Performances', 'Jamming', 'Behind the Scenes', 'Artists', 'Events', 'Retreats', 'College Memories'], cat => {
    $('#grid').innerHTML = G.map((g, i) => cat === 'All' || g.category === cat ? tile(g, i) : '').join('') || '<p>No photos here yet.</p>';
  });
  function show(n) {
    at = (n + shown.length) % shown.length; const g = G[shown[at]];
    $('#lbFig').innerHTML = `<img src="${g.src}" alt="${esc(g.title)}"><figcaption>${esc(g.title)}, ${esc(g.category)} (${at + 1} of ${shown.length})</figcaption>${g.videoUrl ? link(g.videoUrl, 'Watch video') : ''}`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-photo]'); if (!b) return;
    shown = $$('[data-photo]', b.parentNode).map(x => +x.dataset.photo); openDialog($('#lightbox')); show(shown.indexOf(+b.dataset.photo));
  });
  $('#lightbox .prev').onclick = () => show(at - 1); $('#lightbox .next').onclick = () => show(at + 1);
  $('#lightbox').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  let sx = null;
  $('#lbFig').addEventListener('pointerdown', e => sx = e.clientX);
  $('#lbFig').addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 45) show(at + (e.clientX < sx ? 1 : -1)); sx = null; });
  const wavePath = 'M0 10 ' + Array.from({ length: 50 }, (_, i) => `Q${i * 20 + 10} ${10 + (i % 2 ? 1 : -1) * (3 + i * 7 % 8)} ${(i + 1) * 20} 10`).join(' ');
  $$('.progress path').forEach(p => p.setAttribute('d', wavePath));
  const fill = $('.progress .fill');
  function galleryProgress() {
    const r = $('#gallery').getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight - r.top) / r.height));
    fill.style.clipPath = `inset(-20px ${(1 - p) * 100}% -20px 0)`;
  }
  addEventListener('scroll', galleryProgress, { passive: true }); galleryProgress();

  /* ---------- music ---------- */
  $('#player').innerHTML = `${'<div class="art" id="pArt"></div>'}<div><h3 id="pTitle"></h3><p class="muted" id="pArtist"></p><canvas id="pWave" role="img" aria-label="Waveform of the current track"></canvas><button class="btn" data-play="" data-label="Play">Play</button> <span id="pLink"></span></div>`;
  let artFor = '';
  function renderPlayerText() {
    if (!$('#pTitle')) return;
    $('#pTitle').textContent = current.title; $('#pArtist').textContent = current.artist;
    if (artFor !== current.id) { artFor = current.id; $('#pArt').innerHTML = img(current.cover, 'Cover art', current.title + ' cover'); $('#pLink').innerHTML = link(current.externalLink, 'Open original', 'btn ghost'); }
    if (reduced) drawPlayer();
  }
  function drawPlayer(t = 0) {
    const c = $('#pWave'); if (!c) return;
    const { g, w, h } = W.fit(c), n = Math.max(30, w / 7 | 0), pk = peaks(current.id, n), p = progress();
    g.clearRect(0, 0, w, h);
    pk.forEach((v, i) => {
      const live = audio.paused || reduced ? 1 : 1 + .3 * Math.sin(t * 7 + i * .6) * Math.max(0, 1 - Math.abs(i / n - p) * 6);
      const bh = Math.min(h, v * h * .8 * live);
      g.fillStyle = i / n <= p ? '#a9d8ff' : 'rgba(47,107,255,.5)'; g.fillRect(i * w / n, (h - bh) / 2, Math.max(2, w / n - 3), bh);
    });
  }
  W.animate($('#pWave'), drawPlayer);
  $('#pWave').onclick = e => { if (audio.duration) audio.currentTime = e.offsetX / e.currentTarget.clientWidth * audio.duration; else toggle(); };
  $('#reelCard').innerHTML = `<div><h3>Now Playing on Beats</h3><p class="muted">Our latest Reel</p></div>${link(D.settings.featuredReel, 'Watch on Instagram', 'btn ghost')}`;
  $('#motmMini').innerHTML = `<div><h3>${esc(motm.artist)}</h3><p class="muted">Musician of the Month, ${monthName}</p></div><a class="btn ghost" href="#motm">Meet them</a>`;
  const row = t => `<li data-id="${esc(t.id)}"><button class="icon" data-play="${esc(t.id)}">&#9654;</button><div><strong>${esc(t.title)}</strong><span class="muted">${esc(t.artist)}</span></div>
    <svg class="bars" viewBox="0 0 160 32" preserveAspectRatio="none" aria-hidden="true">${peaks(t.id, 40).map((v, i) => `<rect x="${i * 4}" y="${16 - v * 15}" width="2" height="${v * 30}"/>`).join('')}</svg><span class="muted" data-dur="${esc(t.id)}">${t.duration || (t.audioUrl ? '' : '0:24')}</span></li>`;
  const LIB = ['Cover Performances', 'Original Compositions', 'Collaborations', 'Live Recordings', 'Featured Performances', 'Playlists'];
  chips($('#libFilters'), ['Everything', ...LIB], pick => {
    $('#library').innerHTML = LIB.filter(s => pick === 'Everything' || s === pick).map(s => s === 'Playlists'
      ? D.playlists.map(p => `<h3>${esc(p.title)}</h3><p class="muted">Playlist. ${esc(p.note)}</p><ul class="tracks">${p.trackIds.map(id => row(track(id))).join('')}</ul>`).join('')
      : `<h3>${s}</h3><ul class="tracks">${D.tracks.filter(t => t.category === s).map(row).join('') || '<li><span></span><p>No tracks added yet.</p></li>'}</ul>`).join('');
    if ($('#pTitle')) sync();
  });
  sync();

  /* ---------- join ---------- */
  $('#worlds').innerHTML = D.recruitment.map((r, i) => `<button class="world" data-world="${i}" aria-label="${esc(r.world)}: roles and registration"><canvas aria-hidden="true"></canvas><span>${esc(r.world)}</span></button>`).join('');
  $$('.world').forEach((el, i) => W.world($('canvas', el), D.recruitment[i].id, el));
  $('#worlds').addEventListener('click', e => {
    const b = e.target.closest('[data-world]'); if (!b) return; const r = D.recruitment[b.dataset.world];
    sheet(`<h2>${esc(r.world)}</h2><h3>Roles</h3><p>${esc(r.roles)}</p><h3>Requirements</h3><p>${esc(r.requirements)}</p><h3>Audition</h3><p>${esc(r.audition)}</p><h3>From a member</h3><p>&ldquo;${esc(r.note)}&rdquo;</p>
      <h3>Register</h3>${url(r.formUrl) ? link(r.formUrl, 'Open the registration form', 'btn') : '<p class="muted">The registration form link has not been added yet. Paste a Tally or Google Forms link into formUrl in content.js.</p>'}`);
  });
  $('#footLinks').innerHTML = link(D.settings.social.instagram, 'Instagram') + link(D.settings.social.youtube, 'YouTube') + `<a href="mailto:${esc(D.settings.contactEmail)}">${esc(D.settings.contactEmail)}</a>`;

  /* ---------- Beats Rewind ---------- */
  const wave = '<svg viewBox="0 0 600 60" aria-hidden="true"><path d="M0 30 Q25 0 50 30 T100 30 T150 30 T200 30 T250 30 T300 30 T350 30 T400 30 T450 30 T500 30 T550 30 T600 30"/></svg>';
  function countUp(el) {
    const end = +el.dataset.count; if (reduced) return el.textContent = end.toLocaleString('en-IN');
    const t0 = performance.now(); const step = t => { const k = Math.max(0, Math.min((t - t0) / 1600, 1)); el.textContent = Math.round(end * (1 - (1 - k) ** 3)).toLocaleString('en-IN'); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  function recapCard(R) {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, '#02040c'); bg.addColorStop(1, '#0c2168'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
    for (let i = 0; i < 18; i++) { g.beginPath(); for (let x = 0; x <= 1080; x += 12) { const y = 1130 + Math.sin(x / 150 + i * .2) * (50 + i * 3) + i * 7; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = 'rgba(100,160,255,.35)'; g.stroke(); }
    g.fillStyle = '#eef3ff'; g.font = '800 92px Anybody, sans-serif'; g.fillText('DJS Beats', 80, 170);
    g.font = '300 50px Anybody, sans-serif'; g.fillText(`Rewind ${R.year}`, 80, 245);
    R.stats.forEach((s, i) => { const x = 80 + (i % 2) * 480, y = 450 + (i / 2 | 0) * 230; g.fillStyle = '#a9d8ff'; g.font = '800 120px Anybody, sans-serif'; g.fillText(s.value.toLocaleString('en-IN'), x, y); g.fillStyle = '#eef3ff'; g.font = '34px "Instrument Sans", sans-serif'; g.fillText(s.label, x, y + 55); });
    g.font = '34px "Instrument Sans", sans-serif'; g.fillText(`Most memorable: ${R.memorableEvent}`, 80, 905); g.fillText(`Most featured: ${R.featuredArtist}`, 80, 960);
    g.font = '600 52px Anybody, sans-serif'; g.fillText('WE WORSHIP MUSIC', 80, 1070);
    g.font = '24px sans-serif'; g.fillStyle = '#9fb0d6'; g.fillText('Sample figures from a prototype', 80, 1310);
    return c.toDataURL('image/png');
  }
  function rewind() {
    const R = D.rewind, part = html => `<section class="rw">${html}</section>`;
    $('#rewindBody').innerHTML =
      part(`<p class="big">Beats Rewind ${R.year}</p>${wave}<p>Scroll to replay the year. Figures shown are samples.</p>`) +
      R.stats.map((s, i) => part(`${art('', 'Moment ' + (i + 1), 'A moment from the year')}<p class="num" data-count="${s.value}">0</p><h3>${esc(s.label)}</h3><p class="muted">${esc(s.description)}</p>`)).join('') +
      part(`${art('', R.memorableEvent)}<p>Most memorable event</p><p class="big">${esc(R.memorableEvent)}</p>${wave}`) +
      part(`${art('', 'Featured artist')}<p>Most featured artist</p><p class="big">${esc(R.featuredArtist)}</p>${wave}`) +
      part(`<p>Genres we played</p><p class="big">${R.genres.map(esc).join('<br>')}</p>`) +
      part(`<p class="big">Biggest moments</p>${R.moments.map(m => `<h3>${esc(m)}</h3>`).join('')}${wave}`) +
      part(`<p class="big">Your recap card</p><img class="recap" id="recapImg" alt="Recap card for DJS Beats ${R.year}: ${R.stats.map(s => s.value + ' ' + s.label).join(', ')}"><p class="muted">Press and hold, or right-click, to save the image.</p><p><button class="btn" id="shareBtn">Share recap</button></p><p id="shareMsg" role="status"></p>`);
    openDialog($('#rewind'));
    const png = recapCard(R); $('#recapImg').src = png;
    $('#shareBtn').onclick = async () => {
      const text = `DJS Beats Rewind ${R.year}: ${R.stats.map(s => s.value.toLocaleString('en-IN') + ' ' + s.label).join(', ')}. We worship music.`;
      try {
        const file = new File([await (await fetch(png)).blob()], `djs-beats-rewind-${R.year}.png`, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text });
      } catch (e) { if (e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(text); $('#shareMsg').textContent = 'Recap text copied.'; } catch { $('#shareMsg').textContent = text; }
    };
    const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; io.unobserve(en.target); countUp(en.target); }), { root: $('#rewind'), threshold: .6 });
    $$('#rewind [data-count]').forEach(n => io.observe(n));
  }
  $$('[data-rewind]').forEach(b => b.onclick = rewind);

  /* ---------- wave dividers ---------- */
  $$('.wavebreak').forEach(el => {
    el.innerHTML = `<svg viewBox="0 0 2400 120" preserveAspectRatio="none">${[0, 1, 2, 3, 4].map(i => `<path vector-effect="non-scaling-stroke" opacity="${.6 - i * .1}" d="M0 60 Q150 ${5 + i * 9} 300 60 T600 60 T900 60 T1200 60 T1500 60 T1800 60 T2100 60 T2400 60"/>`).join('')}</svg>`;
  });

  /* ---------- scroll motion ---------- */
  function motion() {
    if (!hasGsap || reduced) {
      $$('.milestones li').forEach(l => l.classList.add('lit'));
      return;
    }
    const mm = gsap.matchMedia();
    gsap.fromTo('.tagline span', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.8, stagger: .5, delay: 2.6, ease: 'power2.out' });
    gsap.to('.tagline', { yPercent: -160, opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: true } });

    mm.add('(min-width: 821px) and (min-height: 560px)', () => {
      const box = $('#past'), list = $('#timeline'); box.classList.add('horizontal');
      const dist = () => Math.max(0, list.scrollWidth - innerWidth);
      /* the "read line" travels right as the timeline advances, so the first and last years both show */
      const setYear = p => { let y = past[0]?.date.slice(0, 4); $$('.node').forEach(n => { if (n.getBoundingClientRect().left < innerWidth * (.08 + p * .6)) y = n.dataset.year; }); $('#yearNow').textContent = y; };
      const tween = gsap.to(list, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.timeline-view', pin: true, scrub: .6, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true
      }, onUpdate() { list.style.setProperty('--draw', Math.min(1, .12 + this.progress() * .9)); setYear(this.progress()); } });
      list.style.setProperty('--draw', .12);
      /* keyboard: bring a focused node into view */
      const focus = e => { const n = e.target.closest('.node'); if (!n || !e.target.matches(':focus-visible')) return; const st = tween.scrollTrigger, y = st.start + Math.min(dist(), n.offsetLeft); lenis ? lenis.scrollTo(y) : scrollTo(0, y); $('.track-clip').scrollLeft = 0; };
      list.addEventListener('focusin', focus);
      return () => { list.removeEventListener('focusin', focus); box.classList.remove('horizontal'); gsap.set(list, { clearProps: 'transform' }); };
    });

    const path = $('.spine .draw-path');
    gsap.fromTo('.spine .draw-path', { clipPath: 'inset(0 -40px 100% -40px)' }, { clipPath: 'inset(0 -40px 0% -40px)', ease: 'none', scrollTrigger: { trigger: '.spine-wrap', start: 'top 70%', end: 'bottom 70%', scrub: true } });
    $$('.milestones li').forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 70%', onEnter: () => li.classList.add('lit'), onLeaveBack: () => li.classList.remove('lit') }));

    gsap.fromTo('.portrait .art', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', ease: 'none', scrollTrigger: { trigger: '.portrait', start: 'top 85%', end: 'top 30%', scrub: true } });
    $$('.wavebreak svg').forEach(s => gsap.fromTo(s, { xPercent: -50 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: s.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('#counters [data-count]').forEach(n => ScrollTrigger.create({ trigger: n, start: 'top 85%', once: true, onEnter: () => countUp(n) }));

    /* gallery: the centre photo fills the screen, then pulls back into the grid */
    const mosaic = $('#mosaic'), mid = mosaic.children[4];
    if (mid) {
      const scale = () => 1.04 * Math.max(innerWidth / mid.offsetWidth, $('.zoom-stage').offsetHeight / mid.offsetHeight);
      gsap.timeline({ scrollTrigger: { trigger: '.zoom-stage', start: 'top top', end: '+=110%', pin: true, scrub: true, invalidateOnRefresh: true } })
        .fromTo(mosaic, { scale }, { scale: 1, ease: 'power1.inOut', duration: 1 })
        .to('.zoom-title', { opacity: 0, duration: .3 }, .55);
    }
    ScrollTrigger.sort(); ScrollTrigger.refresh();
  }

  const spy = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) $$('#menu a').forEach(a => a.classList.toggle('active', a.hash === '#' + en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'about', 'events', 'wins', 'gallery', 'music', 'join'].forEach(id => spy.observe(document.getElementById(id)));
  W.ripples($('#fx'));

  /* ---------- start ---------- */
  const fonts = document.fonts ? Promise.all([document.fonts.load('800 80px Anybody'), document.fonts.load('16px "Instrument Sans"')]).catch(() => {}) : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 2000))]).then(() => {
    const h = W.hero($('#heroCanvas'));
    document.fonts?.ready.then(() => h.rebuild());
    motion();
    document.body.classList.remove('loading');
    if (location.hash.length > 1) goTo(location.hash.slice(1));
  });
})();
