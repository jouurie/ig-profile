/* 이결 사이트의 SVG와 움직임. 글과 주소는 바꾸지 않고 화면에 있는 물건에 반응만 더한다. */
(() => {
  'use strict';
  if (window.IG_FRAME_SHELL) return;
  const NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement, body = document.body;
  const $ = (s, h = document) => h.querySelector(s), $$ = (s, h = document) => [...h.querySelectorAll(s)];
  root.classList.add('live');

  function svg(tag, attrs = {}, ...kids) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.append(...kids);
    return node;
  }
  function draw(viewBox, markup, cls) {
    const node = svg('svg', { viewBox, class: cls, 'aria-hidden': 'true', focusable: 'false' });
    node.innerHTML = markup;
    return node;
  }
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  /* 움직이는 중에도 원래 자리를 잰다. */
  function flat(node, host) {
    let x = 0, y = 0;
    for (let n = node; n && n !== host; n = n.offsetParent) {
      x += n.offsetLeft; y += n.offsetTop;
      for (let k = n.parentElement; k && k !== n.offsetParent; k = k.parentElement) { x -= k.scrollLeft; y -= k.scrollTop; }
      if (n.offsetParent && n.offsetParent !== host) { x += n.offsetParent.clientLeft - n.offsetParent.scrollLeft; y += n.offsetParent.clientTop - n.offsetParent.scrollTop; }
    }
    return { left: x + host.clientLeft, top: y + host.clientTop, width: node.offsetWidth, height: node.offsetHeight, right: x + host.clientLeft + node.offsetWidth, bottom: y + host.clientTop + node.offsetHeight };
  }
  const replay = (node, cls) => { node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); };

  /* 화면에 들어올 때 한 번 움직인다. 들어오기 전에도 내용은 숨기지 않는다. */
  const seen = new IntersectionObserver(list => list.forEach(item => {
    if (!item.isIntersecting) return;
    seen.unobserve(item.target);
    item.target.classList.add('live-in');
  }), { rootMargin: '0px 0px -8% 0px' });
  const enter = (nodes, step = 0) => nodes.forEach((node, i) => {
    node.style.setProperty('--live-wait', Math.min(i * step, 420) + 'ms');
    node.classList.add('live-enter');
    seen.observe(node);
  });

  /* 구역 제목: 네모 띠 대신 제목에서 심박선이 뻗어 나간다. */
  function pulseLine(heading) {
    if (heading.querySelector('.live-line')) return;
    const line = svg('path', { class: 'live-line-base', pathLength: '1' });
    const spark = svg('path', { class: 'live-line-spark', pathLength: '1' });
    const art = svg('svg', { class: 'live-line', 'aria-hidden': 'true', focusable: 'false' }, line, spark);
    heading.append(art);
    const lay = () => {
      const w = Math.round(art.clientWidth), h = 30, m = 17;
      if (!w) return;
      let d = `M0 ${m}`, x = 14;
      const beat = [[6, 0], [10, -4], [14, 0], [20, 0], [24, 5], [30, -14], [36, 11], [41, 0], [50, 0], [57, -5], [64, 0]];
      while (x + 70 < w) {
        for (const [dx, dy] of beat) d += `L${x + dx} ${m + dy}`;
        x += Math.max(150, w / 4);
      }
      d += `L${w} ${m}`;
      art.setAttribute('viewBox', `0 0 ${w} ${h}`);
      line.setAttribute('d', d); spark.setAttribute('d', d);
    };
    new ResizeObserver(lay).observe(art);
    lay();
    seen.observe(heading);
  }

  /* 메인 현관: 문, 문구멍, 스위치, 우산, 휴대폰, 슬리퍼가 각각 반응한다. */
  function entrance() {
    const scene = $('.page-index .scene'), photo = scene && $(':scope > img', scene), open = $('#door-open'), hero = $('#intro');
    if (!photo || !open) return;
    const W = 1816, H = 866, box = (n, x, y, w, h) => Object.assign(n.style, { left: x / W * 100 + '%', top: y / H * 100 + '%', width: w / W * 100 + '%', height: h / H * 100 + '%' });
    const stage = el('div', 'live-stage');
    const hall = el('div', 'live-hall'), him = el('img');
    him.src = $('#portrait')?.src || ''; him.alt = ''; him.decoding = 'async';
    hall.append(him, draw('0 0 380 629', '<path class="lv-lintel" d="M0 0h380v629H0z"/>'));
    box(hall, 697, 34, 380, 629);
    const leaf = el('div', 'live-leaf');
    box(leaf, 697, 34, 380, 629);
    const face = el('span', 'live-leaf-face');
    Object.assign(face.style, { backgroundImage: `url("${photo.currentSrc || photo.src}")`, backgroundSize: `${W / 380 * 100}% ${H / 629 * 100}%`, backgroundPosition: `${697 / (W - 380) * 100}% ${34 / (H - 629) * 100}%` });
    leaf.append(face);
    const air = draw(`0 0 ${W} ${H}`, `
      <path class="lv-night" d="M0 0h1816v866H0z"/>
      <path class="lv-beam" d="M697 663h380l190 203H500z"/>
      <path class="lv-sill" d="M700 664h374"/>
      <path class="lv-screen" d="M1578 456 1660 443l42 13-88 12z"/>
      <circle class="lv-halo" cx="1640" cy="452" r="120"/>
      <g class="lv-buzz"><path d="M1552 432q-16 16 0 34M1534 422q-24 26 0 54M1722 432q16 16 0 34M1740 422q24 26 0 54"/></g>
      <g class="lv-steps">${[[1120, 742, -20], [1078, 706, -30], [1010, 718, -34], [962, 690, -20], [912, 704, -10], [880, 676, 0]].map(([x, y, r], i) => `<g style="--i:${i}" transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="9" ry="14"/><ellipse cy="21" rx="7" ry="6"/></g>`).join('')}</g>
      <g class="lv-shower">${Array.from({ length: 34 }, (_, i) => `<path style="--i:${i % 9}" d="M${28 + i * 54} ${-60 - (i * 97) % 240}l-9 54"/>`).join('')}</g>
      <g class="lv-splash">${[[240, 790], [470, 812], [650, 742], [840, 806], [1040, 830], [1290, 800]].map(([x, y], i) => `<ellipse style="--i:${i}" cx="${x}" cy="${y}" rx="34" ry="8"/>`).join('')}</g>
      <g class="lv-brolly"><path d="M286 372C290 262 356 214 420 214s130 48 134 158q-22-24-45 0-22-24-44 0-23-24-45 0-23-24-45 0-22-24-44 0-23-24-45 0z"/><path d="M420 214v-22M420 214c-24 40-44 92-45 158M420 214c24 40 44 92 45 158M420 366v78"/></g>`, 'live-air');
    const eye = el('button', 'live-spot live-eye');
    eye.type = 'button'; eye.setAttribute('aria-label', '문구멍 들여다보기'); eye.title = '문구멍';
    eye.append(draw('0 0 64 64', '<circle class="lv-lens" cx="32" cy="32" r="28"/><path class="lv-white" d="M8 32Q32 10 56 32 32 54 8 32z"/><g class="lv-pupil"><circle cx="32" cy="32" r="10" fill="#7ea6ee"/><circle cx="32" cy="32" r="5" fill="#20152f"/><circle cx="35" cy="29" r="2" fill="#fff"/></g><path class="lv-lid" d="M4 32A28 28 0 0 1 60 32Q32 10 4 32z"/><path class="lv-lid lv-lid-low" d="M4 32A28 28 0 0 0 60 32Q32 54 4 32z"/>'));
    const spot = (cls, label, x, y, w, h) => {
      const b = el('button', 'live-spot ' + cls); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label;
      b.append(draw('0 0 40 40', '<circle class="lv-ring" cx="20" cy="20" r="8"/><circle class="lv-dot" cx="20" cy="20" r="4"/>', 'live-mark'));
      box(b, x, y, w, h); return b;
    };
    const lamp = spot('live-lamp', '현관 불 끄기', 1274, 184, 82, 104), brolly = spot('live-brolly', '우산 펼치기', 366, 366, 112, 200);
    const phone = spot('live-phone', '휴대폰 켜기', 1552, 418, 166, 74), shoes = spot('live-shoes', '슬리퍼 건드리기', 1090, 712, 182, 114);
    lamp.setAttribute('aria-pressed', 'false');
    box(eye, 845, 183, 80, 80);
    leaf.append(eye);
    Object.assign(eye.style, { left: (845 - 697) / 380 * 100 + '%', top: (183 - 34) / 629 * 100 + '%', width: 80 / 380 * 100 + '%', height: 80 / 629 * 100 + '%' });
    const count = el('span', 'live-count'); count.setAttribute('aria-hidden', 'true');
    count.append(draw('0 0 84 64', '<path d="M12 4h60a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H34L22 61V50H12a8 8 0 0 1-8-8V12a8 8 0 0 1 8-8z"/><path class="lv-missed" d="M18 20c3 10 9 16 19 19l4-5-7-4-3 3c-4-2-6-4-8-8l3-3-4-7z"/>'), el('b', '', '1'));
    box(count, 1590, 330, 116, 88);
    stage.append(hall, leaf, air, lamp, brolly, phone, shoes, count);
    photo.after(stage);

    const place = () => {
      const w = photo.clientWidth, h = photo.clientHeight;
      if (!w || !h) return;
      const s = Math.max(w / W, h / H), pos = getComputedStyle(photo).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      Object.assign(stage.style, { width: W * s + 'px', height: H * s + 'px', left: photo.offsetLeft + (w - W * s) * pos[0] + 'px', top: photo.offsetTop + (h - H * s) * pos[1] + 'px' });
      stage.style.setProperty('--live-scale', s);
      shoes.hidden = 769 * s + (h - H * s) * pos[1] > h;
      const top = -(h - H * s) * pos[1], left = -(w - W * s) * pos[0];
      stage.style.clipPath = `inset(${top}px ${Math.max(0, W * s - w - left)}px ${Math.max(0, H * s - h - top)}px ${left}px)`;
    };
    new ResizeObserver(place).observe(photo);
    photo.addEventListener('load', place); place();

    const look = event => {
      const r = eye.getBoundingClientRect(), dx = event.clientX - r.left - r.width / 2, dy = event.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
      stage.style.setProperty('--look-x', (dx / d * k).toFixed(3)); stage.style.setProperty('--look-y', (dy / d * k).toFixed(3));
    };
    scene.addEventListener('pointermove', look, { passive: true });
    open.addEventListener('pointerenter', () => stage.classList.add('is-ajar'));
    open.addEventListener('pointerleave', () => stage.classList.remove('is-ajar'));
    open.addEventListener('focus', () => stage.classList.add('is-ajar'));
    open.addEventListener('blur', () => stage.classList.remove('is-ajar'));
    const sync = () => {
      const isOpen = hero.classList.contains('is-choosing');
      stage.classList.toggle('is-open', isOpen); eye.tabIndex = isOpen ? -1 : 0; eye.inert = isOpen;
    };
    new MutationObserver(sync).observe(hero, { attributes: true, attributeFilter: ['class'] }); sync();
    eye.addEventListener('click', () => replay(stage, 'is-peeking'));
    lamp.addEventListener('click', () => {
      const night = stage.classList.toggle('is-night');
      hero.classList.toggle('live-night', night);
      lamp.setAttribute('aria-pressed', String(night)); lamp.setAttribute('aria-label', night ? '현관 불 켜기' : '현관 불 끄기'); lamp.title = lamp.getAttribute('aria-label');
    });
    brolly.addEventListener('click', () => replay(stage, 'is-raining'));
    let missed = 0;
    phone.addEventListener('click', () => { count.lastElementChild.textContent = missed = missed % 99 + 1; replay(stage, 'is-calling'); });
    shoes.addEventListener('click', () => { replay(stage, 'is-walking'); });
    stage.addEventListener('animationend', event => {
      const done = { 'lv-brolly': 'is-raining', 'lv-count': 'is-calling', 'lv-peek': 'is-peeking', 'lv-walk-end': 'is-walking' }[event.animationName];
      if (done) stage.classList.remove(done);
    });
  }

  /* 사진은 커서를 따라 기운다. */
  function tilt(node, max = 7) {
    if (!node || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    node.classList.add('live-tilt');
    node.addEventListener('pointermove', event => {
      const r = node.getBoundingClientRect();
      node.style.setProperty('--tilt-y', ((event.clientX - r.left) / r.width - .5) * 2 * max + 'deg');
      node.style.setProperty('--tilt-x', -((event.clientY - r.top) / r.height - .5) * 2 * max + 'deg');
      node.style.setProperty('--shine', (event.clientX - r.left) / r.width * 100 + '%');
    }, { passive: true });
    node.addEventListener('pointerleave', () => { node.style.removeProperty('--tilt-x'); node.style.removeProperty('--tilt-y'); });
  }

  /* 세계관: 다리 위로 불빛이 지나가고, 소재마다 그 장면의 물건이 그려진다. */
  const CUES = {
    '방': '<path d="M5 34V14M5 28h38v6M43 28v-5a5 5 0 0 0-5-5H18v10M9 24a4 4 0 1 0 8 0 4 4 0 0 0-8 0z"/><path class="lv-accent" d="M31 5v5M27 13h8l-2-4h-4z"/>',
    '현관': '<path d="M24 6C13 6 6 14 5 24q5-5 9.500 0 4.750-5 9.500 0 4.750-5 9.500 0 4.500-5 9.500 0C42 14 35 6 24 6zM24 6V3M24 24v14a4 4 0 0 1-8 0"/><path class="lv-accent" d="M34 32v4M40 30v4M8 32v4"/>',
    '문자': '<path d="M14 4h20a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM21 39h6"/><path class="lv-accent" d="M15 12h12v7h-7l-3 3v-3h-2zM22 26h11v6H22z"/>',
    '생활': '<path d="M8 17h32l-3 25H11zM16 17c0-16 16-16 16 0"/><path class="lv-accent" d="M18 25v10M24 25v10M30 25v10"/>',
    '기록 발견': '<path d="M9 5h23v13M9 5v36h14M14 13h13M14 20h10M14 27h7"/><path class="lv-accent" d="M23 30a8 8 0 1 0 16 0 8 8 0 0 0-16 0zM37 36l7 7"/>',
    '들켰을 때': '<path d="M4 24C12 11 36 11 44 24 36 37 12 37 4 24z"/><path class="lv-accent" d="M17 24a7 7 0 1 0 14 0 7 7 0 0 0-14 0zM24 5v4M10 9l3 4M38 9l-3 4"/>',
    '가족 연락': '<path d="M13 6 7 13c1 14 13 27 28 29l7-7-9-7-5 4c-5-2-9-6-11-11l4-5z"/><path class="lv-accent" d="M28 8c6 1 11 6 12 12M27 15c3 0 6 3 6 6"/>',
    '외부 압박': '<path d="M5 12h38v26H5zM5 13l19 14 19-14"/><path class="lv-accent" d="M24 31c-7-5-8-9-5-11 2-2 4-1 5 1 1-2 3-3 5-1 3 2 2 6-5 11z"/>'
  };
  function world() {
    const view = $('.world-stage .world-panorama');
    if (view) {
      const lights = [[480, 110], [714, 218], [840, 281], [932, 321]], road = 'M-90 140 545 285 860 365 1110 420 1345 476';
      const water = [[430, 548], [560, 604], [660, 640], [900, 566], [1010, 628], [1120, 690], [1200, 560], [1240, 720], [1330, 610], [1400, 668], [1470, 580], [1500, 726], [1560, 640], [1640, 560], [1660, 700], [1710, 618], [1750, 740], [1590, 600]];
      view.append(draw('0 0 1816 769', `
        <defs><radialGradient id="lv-lamp"><stop stop-color="#fff3d6" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd9a8" stop-opacity=".5"/><stop offset="1" stop-color="#ffb7d4" stop-opacity="0"/></radialGradient></defs>
        <g class="lv-lamps">${lights.map(([x, y], i) => `<circle style="--i:${i}" cx="${x}" cy="${y}" r="${70 - i * 12}" fill="url(#lv-lamp)"/>`).join('')}</g>
        <path class="lv-car" pathLength="100" d="${road}"/><path class="lv-car lv-car-late" pathLength="100" d="${road}"/><path class="lv-car lv-car-back" pathLength="100" d="${road}"/>
        <g class="lv-river">${water.map(([x, y], i) => `<path style="--i:${i % 7}" d="M${x} ${y}q20-6 40 0t40 0"/>`).join('')}</g>`, 'live-view'));
      $('.live-view', view).setAttribute('preserveAspectRatio', 'xMidYMid slice');
      view.classList.add('has-live');
    }
    $$('.world-cue-table tr').forEach(row => {
      const head = $('th', row), art = CUES[head.textContent.trim()];
      if (!art) return;
      const icon = draw('0 0 48 48', art, 'live-cue');
      $$('path', icon).forEach(p => p.setAttribute('pathLength', '1'));
      head.prepend(icon);
      row.addEventListener('pointerenter', () => replay(icon, 'is-again'));
    });
    const FILES = {
      '이결의 방': '<path d="M9 44V5h30v39M4 44h40"/><path class="lv-accent" d="M14 10h20v34H14z"/><path d="M29 27h.01"/>',
      '생활 돌봄': '<path d="M10 14h28l3 30H7zM14 14V6h20v8M14 10h20"/><path class="lv-accent" d="M21 22h6v5h5v6h-5v5h-6v-5h-5v-6h5z"/>',
      '숨은 기록': '<path d="M13 3h22a3 3 0 0 1 3 3v36a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM21 40h6"/><path class="lv-accent" d="M17 20h14v12H17zM20 20v-4a4 4 0 0 1 8 0v4"/>',
      '가족 그림자': '<path d="M4 44V21L24 6l20 15v23zM18 44V31h12v13"/><path class="lv-accent" d="M15 24a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM33 24a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>'
    };
    $$('.world-file > h3').forEach(head => {
      const art = FILES[head.textContent.trim()];
      if (!art) return;
      const icon = draw('0 0 48 48', art, 'live-file');
      $$('path', icon).forEach(p => p.setAttribute('pathLength', '1'));
      head.append(icon);
    });
    enter($$('.world-cue-table tr'), 60);
    enter($$('.world-file'), 90);
  }

  /* 주변 인물: 고른 이름과 인물 카드가 한 줄로 이어진다. */
  function people() {
    const browser = $('.npc-reader-browser'), card = $('#npc-detail');
    if (!browser || !card) return;
    const line = svg('path', { class: 'lv-thread', pathLength: '1' }), knot = svg('path', { class: 'lv-knot', d: 'M0 9C-10 2-12-4-8-8-5-11-1-10 0-6 1-10 5-11 8-8 12-4 10 2 0 9Z' });
    const art = svg('svg', { class: 'live-thread', 'aria-hidden': 'true', focusable: 'false' }, line, knot);
    browser.append(art);
    let last = null;
    const lay = () => {
      const pick = $('.npc-directory-choice[aria-pressed="true"]', browser), b = { left: 0, top: 0, width: browser.offsetWidth, height: browser.offsetHeight }, c = flat(card, browser);
      const p = pick && flat(pick, browser);
      if (!p || !p.width || c.top > p.bottom) { art.style.display = 'none'; return; }
      art.style.display = '';
      art.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
      const name = flat($('.npc-tree-name', pick), browser);
      const x1 = name.right - b.left + 4, y1 = p.top + p.height / 2 - b.top, x2 = c.left - b.left + parseFloat(getComputedStyle(card).paddingLeft) + 2, y2 = Math.min(c.top - b.top + 46, b.height - 20), mid = (x2 - x1) / 2;
      line.setAttribute('d', `M${x1} ${y1}C${x1 + mid} ${y1 + 26} ${x2 - mid} ${y2 - 26} ${x2} ${y2}`);
      knot.setAttribute('transform', `translate(${x2} ${y2})`);
      if (last !== pick) { last = pick; replay(art, 'is-drawn'); }
    };
    new MutationObserver(lay).observe(browser, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-expanded'] });
    new ResizeObserver(lay).observe(browser);
    lay();
  }

  /* 도입부: 장면을 고르면 필름이 한 칸 감긴다. */
  function film() {
    const reel = $('.page-starts .film'), picture = $('.scene-picture');
    if (!reel || !picture) return;
    let step = 0, now = null;
    const roll = () => {
      const at = $$('.scene-choice').findIndex(b => b.getAttribute('aria-pressed') === 'true');
      if (at === now) return;
      const back = now !== null && at < now;
      if (now !== null) { step += back ? -1 : 1; reel.style.setProperty('--roll', step * 78 + 'px'); picture.style.setProperty('--from', back ? '-38%' : '38%'); replay(picture, 'live-roll'); }
      now = at;
    };
    new MutationObserver(roll).observe(reel, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    roll();
    enter($$('.scene-choice'), 55);
  }

  /* 플레이리스트: 카세트 릴이 돌고, 고른 곡 옆에 음파가 뛴다. */
  function tape() {
    const cover = $('.player > img');
    if (!cover) return;
    const holder = el('div', 'live-tape');
    cover.before(holder); holder.append(cover);
    const reel = x => `<g class="lv-reel" style="transform-origin:${x}px 61px"><circle cx="${x}" cy="61" r="11"/><path d="M${x} 50v6M${x} 66v6M${x - 11} 61h6M${x + 5} 61h6M${x - 8} 53l4 4M${x + 4} 65l4 4"/><circle class="lv-hub" cx="${x}" cy="61" r="4"/></g>`;
    holder.append(draw('0 0 190 134', reel(54) + reel(136), 'live-reels'));
    const wave = draw('0 0 28 18', [0, 1, 2, 3, 4].map(i => `<path style="--i:${i}" d="M${3 + i * 5.500} 16V${[9, 4, 7, 3, 10][i]}"/>`).join(''), 'live-wave');
    const mark = () => {
      const row = $('#track-list .track-button[aria-pressed="true"],#track-list [aria-current="true"]');
      if (row && wave.parentNode !== row) { row.append(wave); replay(holder, 'is-winding'); }
      holder.classList.toggle('is-playing', $('#track-play')?.getAttribute('aria-pressed') === 'true');
    };
    new MutationObserver(mark).observe($('#playlist'), { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] });
    mark();
    enter($$('#track-list > li'), 35);
  }

  /* 이용 안내: 고른 메뉴를 따라 하트가 심박선 위를 옮겨 다닌다. */
  function guide() {
    const menu = $('.page-guide #guide-tabs');
    if (!menu) return;
    const heart = draw('0 0 24 24', '<path d="M12 20C5 15 2 11 2 7.500 2 4.500 4.300 3 6.800 3 9 3 11 4.300 12 6.500 13 4.300 15 3 17.200 3 19.700 3 22 4.500 22 7.500 22 11 19 15 12 20z"/>', 'live-heart');
    menu.append(heart);
    let at = null;
    const lay = () => {
      const pick = $('.guide-nav-items [aria-selected="true"]', menu);
      if (!pick) return;
      const m = { left: 0, top: 0, width: menu.offsetWidth }, p = flat(pick, menu), rail = getComputedStyle(menu).borderRightWidth !== '0px';
      heart.style.translate = rail ? `${m.width - 13}px ${p.top - m.top + p.height / 2 - 12}px` : `${p.left - m.left + p.width / 2 - 12}px ${p.top - m.top - 9}px`;
      if (at && at !== pick) replay(heart, 'is-beating');
      at = pick;
    };
    new MutationObserver(lay).observe(menu, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    new ResizeObserver(lay).observe(menu);
    lay();
    const panel = $('#guide-panel');
    const tips = () => $$('.play-tip-icon path', panel).forEach(p => p.setAttribute('pathLength', '1'));
    new MutationObserver(tips).observe(panel, { childList: true }); tips();
  }

  function start() {
    $$('main .section-heading').forEach(pulseLine);
    entrance(); tilt($('.page-index .notebook > figure')); world(); people(); film(); tape(); guide();
    enter($$('.page-index .record-toggle'), 90);
    enter($$('.page-index .tags span:not(.tag-row)'), 30);
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
