/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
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

  /* 메인 현관: 문, 문구멍, 스위치, 우산, 휴대폰, 슬리퍼가 각각 반응한다. */
  function entrance() {
    const scene = $('.page-index .scene'), photo = scene && $(':scope > img', scene), open = $('#door-open'), hero = $('#intro');
    if (!photo || !open) return;
    const W = 1816, H = 866, box = (n, x, y, w, h) => Object.assign(n.style, { left: x / W * 100 + '%', top: y / H * 100 + '%', width: w / W * 100 + '%', height: h / H * 100 + '%' });
    const stage = el('div', 'live-stage');
    const hall = el('div', 'live-hall');
    hall.append(draw('0 0 380 629', '<path class="lv-shaft" d="M-60 0h150L330 629H60z"/><path class="lv-shaft" d="M170 0h60L470 629H350z"/><g class="lv-dust"><circle cx="92" cy="410" r="4"/><circle cx="168" cy="250" r="3"/><circle cx="214" cy="470" r="5"/><circle cx="262" cy="330" r="3"/><circle cx="300" cy="520" r="4"/><circle cx="322" cy="190" r="3"/><circle cx="140" cy="560" r="3"/></g><path class="lv-lintel" d="M0 0h380v629H0z"/>'));
    box(hall, 697, 34, 380, 629);
    const leaf = el('div', 'live-leaf');
    box(leaf, 697, 34, 380, 629);
    const face = el('span', 'live-leaf-face');
    Object.assign(face.style, { backgroundImage: `url("${photo.currentSrc || photo.src}")`, backgroundSize: `${W / 380 * 100}% ${H / 629 * 100}%`, backgroundPosition: `${697 / (W - 380) * 100}% ${34 / (H - 629) * 100}%` });
    leaf.append(face);
    const air = draw(`0 0 ${W} ${H}`, `
      <path class="lv-night" fill-rule="evenodd" d="M0 0h1816v866H0zM697 34v629h380V34z"/><path class="lv-night lv-night-door" d="M697 34h380v629H697z"/>
      <defs><linearGradient id="lv-floor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff4dc" stop-opacity=".95"/><stop offset="1" stop-color="#ffc9dc" stop-opacity=".25"/></linearGradient></defs><path class="lv-beam" d="M697 663h380l250 203H450z"/>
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
    const fittings = new Map();
    const spot = (cls, label, x, y, w, h) => {
      const b = el('button', 'live-spot ' + cls); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label;
      b.append(draw('0 0 40 40', '<circle class="lv-ring" cx="20" cy="20" r="8"/><circle class="lv-dot" cx="20" cy="20" r="4"/>', 'live-mark'));
      fittings.set(b, { x: x + w / 2, y: y + h / 2, w, h });
      box(b, x, y, w, h); return b;
    };
    const lamp = spot('live-lamp', '현관 불 끄기', 1274, 184, 82, 104), brolly = spot('live-brolly', '우산 펼치기', 366, 366, 112, 200);
    const phone = spot('live-phone', '휴대폰 켜기', 1552, 418, 166, 74), shoes = spot('live-shoes', '슬리퍼 건드리기', 1090, 712, 182, 114);
    const lock = spot('live-lock', '도어락 기록 보기', 967, 361, 76, 110);
    const medicine = spot('live-medicine', '약 봉투 보기', 1400, 319, 142, 106);
    lamp.setAttribute('aria-pressed', 'false');
    box(eye, 845, 183, 80, 80);
    leaf.append(eye);
    Object.assign(eye.style, { left: (845 - 697) / 380 * 100 + '%', top: (183 - 34) / 629 * 100 + '%', width: 80 / 380 * 100 + '%', height: 80 / 629 * 100 + '%' });
    const count = el('span', 'live-count'); count.setAttribute('aria-hidden', 'true');
    count.append(draw('0 0 84 64', '<path d="M12 4h60a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H34L22 61V50H12a8 8 0 0 1-8-8V12a8 8 0 0 1 8-8z"/><path class="lv-missed" d="M18 20c3 10 9 16 19 19l4-5-7-4-3 3c-4-2-6-4-8-8l3-3-4-7z"/>'), el('b', '', '1'));
    box(count, 1590, 330, 116, 88);
    stage.append(hall, leaf, air, lamp, brolly, phone, shoes, lock, medicine, count);
    photo.after(stage);

    const place = () => {
      const w = photo.clientWidth, h = photo.clientHeight;
      if (!w || !h) return;
      const s = Math.max(w / W, h / H), pos = getComputedStyle(photo).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      Object.assign(stage.style, { width: W * s + 'px', height: H * s + 'px', left: photo.offsetLeft + (w - W * s) * pos[0] + 'px', top: photo.offsetTop + (h - H * s) * pos[1] + 'px' });
      stage.style.setProperty('--live-scale', s);
      shoes.hidden = 769 * s + (h - H * s) * pos[1] > h;
      const top = -(h - H * s) * pos[1], left = -(w - W * s) * pos[0];
      // Align the marker with the illustration even when the touch area is larger.
      const targetSize = 40, half = targetSize / 2;
      const phoneX = Math.min(left + w - half, Math.max(fittings.get(phone).x * s, fittings.get(medicine).x * s + targetSize));
      const medX = Math.min(fittings.get(medicine).x * s, phoneX - targetSize);
      for (const target of [lamp, lock, medicine, phone]) {
        const point = fittings.get(target);
        const x = point.x * s, y = point.y * s;
        target.hidden = x < left || y < top || x > left + w || y > top + h;
        const tw = Math.max(targetSize, point.w * s), th = Math.max(targetSize, point.h * s);
        let cx = x, cy = y;
        if (point.w * s < targetSize) {
          if (target === phone) cx = phoneX;
          if (target === medicine) {
            cx = medX;
            cy = Math.max(y, fittings.get(lamp).y * s + targetSize);
          }
        }
        Object.assign(target.style, { left: cx - tw / 2 + 'px', top: cy - th / 2 + 'px', width: tw + 'px', height: th + 'px' });
        Object.assign(target.firstElementChild.style, { left: tw / 2 + x - cx + 'px', top: th / 2 + y - cy + 'px' });
      }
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
    phone.addEventListener('click', () => replay(stage, 'is-calling'));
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

  /* 세계관: 다리 위로 불빛이 지나가고. */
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
    enter($$('.world-cue-table tr'), 60);
    enter($$('.world-file'), 90);
  }

  /* 도입부 사진 넘기기 */
  function scenePhotos() {
    const picker = $('.scene-picker'), picture = $('.scene-picture');
    if (!picker || !picture) return;
    const buttons = $$('.scene-choice', picker);
    let active = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
    new MutationObserver(() => {
      const next = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
      if (next < 0 || next === active) return;
      picture.style.setProperty('--from', next < active ? '-38%' : '38%');
      replay(picture, 'live-roll');
      active = next;
    }).observe(picker, { subtree: true, attributeFilter: ['aria-pressed'] });
    enter(buttons, 55);
  }

  /* 플레이리스트: 카세트 릴이 돌고, 고른 곡 옆에 음파가 뛴다. */
  function tape() {
    const cover = $('.player > img');
    if (!cover) return;
    const holder = el('div', 'live-tape');
    const print = el('div', 'tape-print');
    cover.before(holder); holder.append(print); print.append(cover);
    // Turn only the two hubs from the original transparent cassette.
    for (const side of ['left', 'right']) {
      const hub = el('i', 'lv-reel hub-' + side);
      hub.setAttribute('aria-hidden', 'true');
      print.append(hub);
    }
    const display = el('div', 'tape-display');
    const position = el('span', 'tape-position');
    position.setAttribute('aria-hidden', 'true');
    const title = $('#track-title');
    title.before(display);
    display.append(position, title, $('#track-artist'));
    let track = null;
    const wave = draw('0 0 28 18', [0, 1, 2, 3, 4].map(i => `<path style="--i:${i}" d="M${3 + i * 5.500} 16V${[9, 4, 7, 3, 10][i]}"/>`).join(''), 'live-wave');
    const mark = () => {
      const row = $('#track-list .track-button[aria-pressed="true"],#track-list [aria-current="true"]');
      if (row && row !== track) {
        track = row;
        const tracks = $$('#track-list .track-button');
        const index = tracks.indexOf(row);
        const side = index < Math.ceil(tracks.length / 2) ? 'A' : 'B';
        position.textContent = side + '  ' + String(index + 1).padStart(2, '0') + ' / ' + tracks.length;
        row.append(wave);
        replay(holder, 'is-winding');
      }
      holder.classList.toggle('is-playing', $('#track-play')?.getAttribute('aria-pressed') === 'true');
    };
    new MutationObserver(mark).observe($('#playlist'), { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] });
    mark();
    enter($$('#track-list > li'), 35);
  }

  // The shell outlives its content frame. Keep only this window's current selection.
  function entranceNotes() {
    const toolbar = $('.page-index .intro-toolbar'), records = $('#record-list');
    if (!toolbar || !records) return;
    let host = window;
    try { if (window.IG_FRAME_CONTENT && parent.IG_FRAME_SHELL) host = parent; } catch { /* Local frame. */ }
    const view = host.IG_NOTE_VIEW ||= { open: false, item: 'lock', mode: 'surface' };
    const toggle = el('button', 'intro-toggle note-toggle', '현관 기록');
    toggle.type = 'button';
    toggle.id = 'note-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'object-note');
    $('#tw-toggle').before(toggle);
    const panel = el('div', 'object-note');
    panel.id = 'object-note';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', toggle.id);
    panel.hidden = true;
    toolbar.append(panel);
    panel.innerHTML = `
      <div class="note-head">
        <div class="note-options" role="group" aria-label="기록 모드">
          <button type="button" data-mode="surface">SURFACE.exe</button>
          <button type="button" data-mode="log">HIDDEN_LOG.sys</button>
        </div>
        <button class="note-close" type="button" aria-label="현관 기록 닫기">×</button>
      </div>
      <div class="note-objects" role="group" aria-label="현관 물건">
        <button type="button" data-object="lock">도어락</button>
        <button type="button" data-object="medicine">약 봉투</button>
        <button type="button" data-object="phone">휴대폰</button>
      </div>
      <p class="note-copy" aria-live="polite" aria-atomic="true"></p>`;
    const notes = {
      lock: { surface: '집에 돌아올 무렵이면 현관등이 미리 켜져 있다.', log: '이결의 휴대폰 메모에 날짜별로 귀가 시각이 적혀 있다.' },
      medicine: { surface: '이결은 약 봉투 옆에 물을 가득 채운 컵을 두었다.', log: '약값을 대신 낸 날의 약국 영수증이 이결의 휴대폰에 남아 있다.' },
      phone: { surface: '이결은 답장을 재촉하는 대신 보냈던 메시지를 지운다.', log: '이결은 답장 간격을 적어 두고, 며칠씩 답장이 늦어지는 주기까지 살폈다.' }
    };
    function paint() {
      panel.classList.toggle('show-log', view.mode === 'log');
      $$('[data-mode]', panel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === view.mode)));
      $$('[data-object]', panel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.object === view.item)));
      $('.note-copy', panel).textContent = notes[view.item][view.mode];
    }
    let opener = toggle;
    function close(restore = false) {
      view.open = false;
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      $('.live-stage')?.classList.remove('is-calling');
      if (restore) {
        const target = opener.getClientRects().length && !opener.hidden ? opener : toggle;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    }
    function show(source, restore = false) {
      opener = source;
      const card = records.contains(source);
      if (card) records.after(panel);
      else {
        $('#intro-toggle[aria-expanded="true"]')?.click();
        toolbar.append(panel);
      }
      view.open = true;
      paint();
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', String(!card));
      /* 카드를 누른 자리에서 화면이 튀지 않게, 카드 밑에 펴진 기록으로는 화면을 옮기지 않는다. */
      if (restore || card) return;
      if (source !== toggle) $('.note-options [aria-pressed="true"]', panel).focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
    toggle.addEventListener('click', () => toggle.getAttribute('aria-expanded') === 'true' ? close() : show(toggle));
    panel.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.matches('.note-close')) return close(true);
      if (button.dataset.object) view.item = button.dataset.object;
      if (button.dataset.mode) view.mode = button.dataset.mode;
      paint();
    });
    for (const button of $$('#intro-toggle,#door-open,#entrance-close')) {
      button.addEventListener('click', () => { if (!panel.hidden) close(); });
    }
    $('#intro').addEventListener('click', event => {
      const spot = event.target.closest('.live-lock,.live-lamp,.live-medicine,.live-phone');
      if (!spot) return;
      view.item = spot.matches('.live-phone') ? 'phone' : spot.matches('.live-medicine') ? 'medicine' : 'lock';
      show(spot);
    });
    const cards = $$('.record-toggle', records);
    records.addEventListener('click', event => {
      const card = event.target.closest('.record-toggle');
      if (!card) return;
      const index = cards.indexOf(card);
      if ((index === 0 || index === 2) && card.getAttribute('aria-expanded') === 'true') {
        view.item = index === 0 ? 'phone' : 'medicine';
        show(card);
      } else if (!panel.hidden && records.contains(opener)) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented || panel.hidden) return;
      if (panel.contains(event.target) || event.target === opener || event.target === toggle) {
        event.preventDefault();
        close(true);
      }
    });
    if (view.open) show(toggle, true);
  }
  // 주의 소재는 떠 있는 쪽지 하나로만 보인다. 마우스는 올리면, 휴대폰은 누르면 뜬다. 아래 내용은 밀지 않는다.
  function warningPeek() {
    const button = $('#tw-toggle'), terms = $$('#tw-copy .warning-term').map(n => n.textContent.replace(/,\s*$/, '').trim()).filter(Boolean);
    if (!button || !terms.length) return;
    const peek = el('div', 'tw-peek');
    peek.setAttribute('aria-hidden', 'true');
    terms.forEach((term, i) => { const chip = el('span', '', term); chip.style.setProperty('--i', i); peek.append(chip); });
    button.parentElement.append(peek);
    let finger = false;
    const set = on => { if (on) peek.style.top = button.offsetTop + button.offsetHeight + 9 + 'px'; peek.classList.toggle('is-on', on); };
    button.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') set(true); });
    button.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') set(false); });
    button.addEventListener('focus', () => { if (button.matches(':focus-visible')) set(true); });
    button.addEventListener('blur', () => set(false));
    button.addEventListener('click', () => { if (finger) set(!peek.classList.contains('is-on')); });
    document.addEventListener('pointerdown', event => {
      finger = event.pointerType === 'touch';
      if (finger && !button.contains(event.target)) set(false);
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') set(false); });
  }
  entranceNotes();
  warningPeek();
  // This deferred script runs after the track list is built. The deck does not depend on the streaming iframe loading.
  tape();

  function start() {
    entrance(); tilt($('.page-index .notebook > figure')); world(); scenePhotos();
    enter($$('.page-index .record-toggle'), 90);
    enter($$('.page-index .tags span:not(.tag-row)'), 30);
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
