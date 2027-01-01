/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* 첫 화면의 이름과 메시지. 스크립트 없이도 원문이 보인다. */
(() => {
  const OUT = 'cubic-bezier(.161,1,.304,1)', IN = 'cubic-bezier(.603,0,.902,.303)';
  const el = (tag, cls, style) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (style) Object.assign(node.style, style);
    return node;
  };
  function div(host, cls, style) {
    const node = el('div', cls, style);
    host?.append(node);
    return node;
  }
  const overlay = (host, cls, style) => {
    const node = div(host, cls, style);
    node.setAttribute('aria-hidden', 'true'); return node;
  };
  const glyph = text => { const i = el('i'); i.textContent = text; return i; };
  const frame = () => new Promise(requestAnimationFrame);
  const wait = (ms, task) => new Promise((done, fail) => {
    const timer = setTimeout(done, ms);
    task?.then(done, fail).finally(() => clearTimeout(timer));
  });
  const go = (node, keys, duration, delay = 0, easing = OUT, fill = 'both') =>
    node.animate(keys, { duration, delay, easing, fill });
  /* 첫 로딩과 첫 화면 글자의 전체 배율. 클수록 느리다. 로딩 선은 type.css의 --pace. 메뉴 전환에는 쓰지 않는다. */
  const PACE = 1;
  const paced = (node, keys, duration, delay = 0, ...rest) => go(node, keys, duration * PACE, delay * PACE, ...rest);
  const pop = (peak, from = .5, to = 1.12) => ({ scale: [from, to, 1], opacity: [0, 1, 1], offset: [0, peak, 1] });
  const spread = { scale: ['0 1', '1 1'] }, shrink = { scale: ['1 1', '0 1'] };
  const font = wait(260, document.fonts.load('800 40px PayboocFont', '한이결'));
  let memo; try { memo = parent.__igType ||= {}; } catch { memo = {}; }

  function home() {
    const scene = document.querySelector('.page-index .scene'), photo = scene?.querySelector(':scope > img');
    const hero = document.querySelector('#intro'), h = hero?.querySelector('h1');
    if (!photo || !h) return;
    const go = paced;
    const drafts = [
      { rows: ['어제 답장 없길래', '무슨 일 있는 줄 알았어.'], key: '누구랑', side: ['있었는지만', '알려 주면 안 돼?'], say: '기다릴게.',
        flood: ['밥은… 먹었어?', '약은 챙겼어?', '집엔 갔어?', '우산은?', '걔는?', '왜 안 읽어?'],
        wall: ['어디야?', '답장은?', '왜 안 읽어?', '누구야?', '전화 받아', '아직 밖이야?', '걔는 갔어?', '미안해', '약은 먹었어?', '자는 거야?', '보고 있지?', '화났어?', '언제 와?', '내가 잘못했어', '막차는?', '읽었잖아', '한마디만', '집엔 왔어?', '왜 말이 없어?', '나 안 자', '옆에 누구야?', '문 앞이야', '우산은?'] },
      { rows: ['택시 번호 적어 뒀어.', '내리면 전화해. 안 하면'], key: '내가', side: ['거기로', '데리러 갈게.'], say: '조심해서 와.' },
      { rows: ['자꾸 연락해서 미안해.', '근데 너 아까 내 문자'], key: '읽었잖아', side: ['왜 아무', '말도 안 해?'], say: '약 문 앞에 뒀어.' }
    ];
    if (getComputedStyle(scene).position === 'static') scene.style.position = 'relative';
    const name = h.textContent.trim(), small = el('span', 'tg-name'), letters = Array.from(name, glyph);
    for (const i of letters) i.dataset.c = i.textContent;
    small.append(...letters);
    h.setAttribute('aria-label', name); small.setAttribute('aria-hidden', 'true'); h.replaceChildren(small);

    const bubble = el('button', 'tg-bubble'), words = el('span'), count = el('small');
    bubble.type = 'button'; bubble.title = '다른 메시지 보기';
    bubble.append(words, count); scene.append(bubble);
    let stage, burst, timer, at = memo.at || 0;
    const draft = () => drafts[at % drafts.length];
    const pause = ms => new Promise(done => { timer = setTimeout(done, ms * PACE); });
    const close = () => { clearTimeout(timer); stage?.remove(); burst?.remove(); stage = burst = null; };
    const seat = () => {
      bubble.style.left = photo.offsetLeft + 16 + 'px';
      bubble.style.top = photo.offsetTop + photo.clientHeight - bubble.offsetHeight - 14 + 'px';
    };
    function settle(bounce) {
      const { rows, key, side, say, flood = [], wall = [] } = draft();
      words.textContent = say;
      count.textContent = [...rows, key, ...side, ...flood, ...wall].join('').replace(/\s/g, '').length + '자 지움';
      bubble.setAttribute('aria-label', say + ' 다른 메시지 보기');
      seat(); bubble.classList.add('is-in');
      if (bounce) go(bubble, pop(.5), 280, 0, OUT, 'none');
    }
    new ResizeObserver(() => {
      if (stage && Math.abs(stage.offsetWidth - photo.clientWidth) + Math.abs(stage.offsetHeight - photo.clientHeight) > 3) {
        close(); settle();
      } else seat();
    }).observe(photo);

    const beatSmall = (ms, after = 0) => letters.forEach((i, n) => {
      const t = after + n * ms * .16;
      go(i, { translate: ['0 0', '0 -9px', '0 2px', '0 0'], scale: ['1 1', '1.06 1.2', '1.04 .93', '1 1'], offset: [0, .26, .6, 1] }, 300, t, OUT, 'none');
      i.animate({ opacity: [0, 1, 0], offset: [0, .26, 1] }, { duration: 296 * PACE, delay: t * PACE, pseudoElement: '::before' });
    });

    /* 답이 없는 문자가 위로 쌓이다가 창을 넘어 화면 전체로 터지고, 한꺼번에 지워진다. */
    async function flood({ flood, wall }, H) {
      const pitch = H / 5, chat = div(stage, 'tg-chat', { fontSize: pitch * .5 + 'px' });
      const gaps = [880, 500, 400, 310, 240, 200];
      for (const [n, text] of flood.entries()) {
        const msg = div(chat, 'tg-msg', { top: n * pitch + 'px', height: pitch * .82 + 'px' }), y = H - (n + 1.08) * pitch;
        msg.textContent = text; msg.append(el('small')); msg.lastChild.textContent = '1';
        go(chat, { translate: [`0 ${n ? y + pitch : y}px`, `0 ${y}px`] }, 200);
        go(msg, pop(.55, .6, 1.07), 220);
        await pause(gaps[n]);
      }
      const box = photo.getBoundingClientRect();
      let cx = box.left + box.width / 2, cy = box.top + box.height / 2, host = document.body;
      if (cy < 0 || cy > innerHeight) return;
      /* 메뉴 줄까지 덮도록 바깥 화면에 깐다. */
      try {
        const view = frameElement.getBoundingClientRect();
        host = parent.document.body; cx += view.left; cy += view.top;
      } catch {}
      burst = overlay(host, 'tg-stage tg-card tg-wall');
      burst.addEventListener('pointerdown', () => { close(); settle(); });
      const w = burst.clientWidth, h = burst.clientHeight, lines = Math.round(h / (w < 700 ? 54 : 82)), size = h / lines, em = size * .6;
      burst.style.fontSize = em + 'px';
      const cells = [];
      for (let l = 0, n = 0; l < lines; l++) {
        const shift = l * 37 % 5 * em * .5, line = div(burst, 'tg-row', { top: l * size + 'px', left: -shift + 'px', height: size + 1 + 'px' });
        for (let x = 0; x < w + shift; n++) {
          const text = wall[(n * 5 + l * 2) % wall.length], cell = el('span', ['', 'is-pink', '', 'is-white', ''][(n + l * 2) % 5]);
          cell.textContent = text; line.append(cell); cells.push(cell);
          x += (text.length * .74 + .8) * em;
        }
      }
      const far = new Map(cells.map(cell => {
        const b = cell.getBoundingClientRect(), dy = b.top + b.height / 2 - cy;
        return [cell, Math.hypot((b.left + b.width / 2 - cx) * .7, dy * (dy < 0 ? .8 : 1.2))];
      }));
      cells.sort((a, b) => far.get(a) - far.get(b));
      const at = (k, ms) => ms * Math.sqrt(k / cells.length);
      cells.forEach((cell, k) => go(cell, { opacity: [0, 1], scale: [1.45, 1] }, 110, at(k, 860), 'cubic-bezier(.3,0,.2,1)'));
      await pause(970);
      chat.remove();
      await pause(620);
      cells.reverse().forEach((cell, k) => go(cell, { opacity: [1, 0] }, 40, at(k, 420), 'linear', 'forwards'));
      await pause(470);
      burst.remove(); burst = null;
    }

    async function message(withName) {
      close();
      const W = photo.clientWidth, H = photo.clientHeight, d = draft();
      const active = stage = overlay(scene, 'tg-stage', {
        left: photo.offsetLeft + 'px', top: photo.offsetTop + 'px', width: W + 'px', height: H + 'px'
      });
      bubble.classList.remove('is-in');
      const fill = div(stage, 'tg-fill');
      /* 가는 선이 스르륵 지나간 뒤 위아래로 열린다. */
      go(fill, [{ scale: '0 .014', easing: 'cubic-bezier(.6,0,.2,1)' }, { scale: '1 .014', offset: .56, easing: 'cubic-bezier(.7,0,.2,1)' }, { scale: '1 1' }], 900);
      await font;
      if (withName) {
        const start = performance.now();
        let prev = start, ok = 0;
        while (stage === active && ok < 3 && prev - start < 400) {
          const now = await frame();
          ok = now - prev < 30 ? ok + 1 : 0;
          prev = Math.max(prev, now);
        }
      }
      if (stage !== active) return;

      /* 모든 줄을 100px로 붙인 뒤 한 번에 잰다. */
      const poster = div(stage, 'tg-poster');
      function row(host, text, tag = 'div', cls) {
        const box = el(tag, cls, { fontSize: '100px' });
        for (const word of text.split(' ')) {
          const i = glyph(word);
          if (box.firstChild) box.append('\u00a0');
          box.append(i);
        }
        host.append(box);
        return box;
      }
      const rows = d.rows.map(text => row(poster, text)), mix = div(poster, 'tg-mix');
      const key = row(mix, d.key, 'span', 'tg-key'), side = div(mix);
      const sides = d.side.map(text => row(side, text, 'span'));

      const ratio = node => node.offsetWidth / 100;
      const w = W * .92, gap = W * .025, rk = ratio(key), rs = sides.map(ratio);
      const sw = (w - gap) / (1 + rk * 1.1 * rs.reduce((sum, r) => sum + 1 / r, 0));
      const sizes = [...rows.map(r => w / ratio(r)), (w - gap - sw) / rk, ...rs.map(r => sw / r)];
      const z = Math.min(1, H * .9 / ((sizes[0] + sizes[1]) * 1.1 + sizes[2]));
      [...rows, key, ...sides].forEach((node, k) => { node.style.fontSize = sizes[k] * z + 'px'; });
      side.style.marginLeft = gap * z + 'px';

      /* 조용히 두 줄을 읽히고 멈췄다가, 분홍 말만 한 번 세게 찍는다. */
      let t = 700;
      const read = (box, gap) => {
        for (const word of box.children) {
          go(word, { opacity: [0, 1], translate: ['0 .3em', '0 0'] }, 380, t);
          t += gap;
        }
      };
      read(rows[0], 170); t += 330;
      read(rows[1], 130); t += 900;
      go(key.firstChild, [{ opacity: 0, scale: 3.6 }, { opacity: 1, offset: .4 }, { opacity: 1, scale: .9, offset: .74 }, { opacity: 1, scale: 1 }], 230, t, 'cubic-bezier(.7,0,.9,.6)');
      t += 165;
      const flash = div(null, 'tg-fill', { background: 'var(--pink)' }); fill.after(flash);
      go(flash, { opacity: [0, .62, 0], offset: [0, .08, 1] }, 520, t, 'ease-out');
      rows.forEach((node, k) => go(node, { translate: ['0 0', `0 ${k ? -.16 : -.08}em`, '0 0'], offset: [0, .16, 1] }, 460, t, OUT, 'none'));
      beatSmall(480, t);
      t += 640;
      read(sides[0], 150); t += 110;
      read(sides[1], 130);
      await pause(t + (d.flood ? 760 : 1100));
      /* 아래 줄부터 덮는다. */
      const top = poster.offsetTop - poster.offsetHeight / 2;
      const cuts = [0, ...[rows[1], mix, sides[1]].map(node => {
        let y = 0;
        for (; node && node !== poster; node = node.offsetParent) y += node.offsetTop;
        return top + y;
      }), H];
      /* 지우개 키를 누르고 있는 것처럼 점점 빨라진다. */
      const wipe = [520, 420, 260, 0];
      for (let k = 3; k >= 0; k--) {
        const band = div(stage, 'tg-band', { top: cuts[k] - 1 + 'px', height: cuts[k + 1] - cuts[k] + 2 + 'px' });
        go(band, spread, k > 1 ? 280 : 200, wipe[k], 'cubic-bezier(.502,0,.201,1)');
      }
      await pause(680);
      const halves = ['left', 'right'].map(s => div(null, 'tg-half', { [s]: 0, transformOrigin: s + ' 50%' }));
      stage.replaceChildren(...halves);
      if (d.flood) { await flood(d, H); stage.querySelector('.tg-chat')?.remove(); }
      /* 남긴 말 */
      const say = div(stage, 'tg-say'), chars = Array.from(d.say, glyph), caret = el('span', 'tg-caret');
      const probe = el('span', '', { fontSize: '100px', whiteSpace: 'pre', visibility: 'hidden' });
      probe.textContent = d.say; say.append(...chars); stage.append(probe);
      say.style.fontSize = Math.min(H * .5, W * .86 / ratio(probe)) + 'px';
      probe.remove(); say.append(caret);
      const put = x => { caret.style.translate = x + 'px .05em'; };
      put(chars[0].offsetLeft);
      /* 다 지우고 망설인다. */
      go(caret, { opacity: [1, 1, 0, 0, 1], offset: [0, .3, .34, .62, .66] }, 560, 0, 'linear', 'none');
      await pause(520);
      for (const i of chars) {
        put(i.offsetLeft + i.offsetWidth);
        go(i, { opacity: [1, 1, 1], scale: ['.7 .3', '1 1.14', '1 1'] }, 170);
        await pause(i.textContent === '…' ? 480 : d.flood ? 135 : 90);
      }
      caret.style.opacity = 0;
      await pause(d.flood ? 1250 : 760);
      go(say, { opacity: [1, 0] }, 180, 0, 'ease-in');
      halves.forEach(n => go(n, shrink, 460, 120, 'cubic-bezier(.703,0,.203,1)'));
      await pause(430);
      settle(true); await pause(180); close();
    }

    bubble.addEventListener('click', e => { e.stopPropagation(); memo.at = ++at; message(false); });
    hero.addEventListener('pointerdown', e => { if (stage && !e.target.closest('.tg-bubble,h1')) { close(); settle(); } }, true);
    let pulse;
    function beat(gap = 760) {
      beatSmall(420);
      pulse = setTimeout(beat, gap, Math.max(430, gap - 90));
    }
    const stop = () => { clearTimeout(pulse); pulse = null; };
    h.addEventListener('pointerenter', () => { if (!pulse) beat(); });
    h.addEventListener('pointerleave', stop);
    window.addEventListener('pagehide', () => { stop(); close(); });

    const start = async () => {
      /* 첫 로딩이 걷힐 때까지 메시지를 붙잡아 둔다. */
      let held = false;
      try { held = parent.IGBoot; await held; } catch {}
      /* 화면이 열린 다음 한 박자 쉰다. */
      await (held ? wait(1550) : frame());
      if (memo.home) { settle(); beatSmall(480); }
      else { memo.home = 1; message(true); }
    };
    let view;
    try { view = frameElement; } catch {}
    if (!view?.hidden) start();
    else new MutationObserver((_, observer) => {
      if (!view.hidden) { observer.disconnect(); start(); }
    }).observe(view, { attributes: true, attributeFilter: ['hidden'] });
  }

  /* 구간마다 처음 한 번만 제목까지 보여 준다. */
  if (/[?&]frame=1/.test(location.search)) {
    home();
    document.querySelector('.page-masthead h1')?.addEventListener('click', () => { try { parent.IGTypeCard?.(); } catch {} });
    return;
  }
  const nav = document.querySelector('header nav');
  if (!nav) return;
  const EASE = 'cubic-bezier(.654,0,.201,1)';
  let stage, last = null;
  /* 첫 로딩: 심박선이 다 지나가고 본문이 준비되면 '1'이 사라지고 화면이 뒤집힌다. */
  async function entry(boot) {
    let open, quick = false;
    window.IGBoot = new Promise(resolve => { open = resolve; });
    const pressed = new Promise(resolve => boot.addEventListener('pointerdown', () => { quick = true; resolve(); }, { once: true }));
    const loaded = async () => {
      while (!document.querySelector('.ig-route-frame:not([hidden])')) await wait(30);
      /* 본문이 뒤에서 다 그려져 화면이 고르게 돌 때 연다. */
      for (let ok = 0, prev = await frame(); ok < 4;) {
        const now = await frame();
        ok = now - prev < 30 ? ok + 1 : 0;
        prev = now;
      }
    };
    const drawn = boot.querySelector('.tg-run').getAnimations().map(a => a.finished);
    await wait(2600, Promise.race([pressed, Promise.all([...drawn, loaded()])]));
    /* 화면이 한순간에 꺼지고 붉은 글씨만 남는다. 글씨째 베여 위아래로 갈라진다. */
    const cuts = [-1, 1].map(side => {
      const cut = el('div', 'tg-cut' + (side > 0 ? ' is-low' : ''));
      if (!quick) div(cut, 'tg-red').append(...Array.from('왔네.', glyph));
      return cut;
    });
    const hold = ms => quick ? null : wait(ms * PACE, pressed);
    if (!quick) {
      await hold(180);
      boot.querySelector('.tg-wait').getAnimations({ subtree: true }).forEach(a => a.pause());
      paced(boot.querySelector('.tg-wait>small'), { opacity: [1, 0], scale: [1, 1.5] }, 260);
      await hold(620);
    }
    boot.classList.add('is-dark');
    boot.replaceChildren(...cuts);
    if (!quick) {
      /* 단번에 찍히고, 멈춘 채 아주 천천히 다가온다. 마침표는 한참 뒤에. */
      for (const cut of cuts) {
        const red = cut.firstChild;
        paced(red, [{ scale: 1.3, easing: 'cubic-bezier(.1,.9,.2,1)' }, { scale: 1, offset: .1, easing: 'linear' }, { scale: 1.06 }], 2100);
        paced(red.lastChild, { opacity: [0, 1] }, 1, 620);
      }
      await hold(1500);
    }
    const slash = div(boot, 'tg-slash');
    await wait(quick ? 140 : 420 * PACE, quick ? go(slash, { transform: ['translate(-100%,16%)', 'none'] }, 100).finished : (paced(slash, { transform: ['translate(-100%,16%)', 'none'] }, 260, 0, 'cubic-bezier(.501,0,.301,1)'), pressed));
    boot.classList.add('is-open');
    open();
    slash.remove();
    const unfold = quick ? 320 : 1250 * PACE;
    cuts.forEach((cut, k) => go(cut, { transform: ['none', k ? 'translate(-7%,62%)' : 'translate(7%,-62%)'] }, unfold, 0, 'cubic-bezier(.45,0,.3,1)'));
    await wait(unfold + 20);
    boot.remove();
  }
  const boot = document.querySelector('.tg-boot');
  if (boot) entry(boot);
  function scene(page, s, W, H, text, t) {
    const wide = W > 700, mid = H / 2;
    const f = Math.min(wide ? Math.max(76, Math.min(W * .085, H * .17)) : W * .2, W * .82 / Math.max(1, text.length * .93));
    function line(host, color = '#1a1338', top = '50%') {
      const row = div(host, 'tg-line', { fontSize: f + 'px', color, top });
      row.append(...Array.from(text.replaceAll(' ', '\u00a0'), glyph));
      return row;
    }
    function path(host, attrs) {
      host.insertAdjacentHTML('beforeend', `<svg class="tg-ecg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path ${attrs}/></svg>`);
      return host.lastChild.firstChild;
    }
    function wave(color, top) {
      const h = Math.max(26, W * .03), n = wide ? 6 : 3, w = 1200 / n, y = top ? 60 : 0;
      let d = `M0 ${y}V30`;
      for (let k = 0; k < n; k++) d += `q${w / 4} ${k % 2 ? 26 : -26} ${w / 2} 0t${w / 2} 0`;
      const crest = div(null, 'tg-crest', { height: h + 'px', [top ? 'top' : 'bottom']: -h + 1 + 'px' });
      crest.innerHTML = `<svg viewBox="0 0 1200 60" preserveAspectRatio="none"><path fill="${color}" d="${d}V${y}z"/></svg>`;
      return crest;
    }
    /* 면과 안쪽 글자를 반대로 움직인다. */
    function sheets(first, second, from, to, hold) {
      const water = page === 'world', gap = water ? 50 : 45;
      const body = text || page === 'index' ? div(null, 'tg-body') : null;
      function sheet(background, content) {
        const move = div(s, 'tg-sheet'), clip = div(move, 'tg-clip', { background });
        if (content) clip.append(content);
        if (water) move.append(wave(background, true), wave(background));
        return move;
      }
      const lead = sheet(first), main = sheet(second, body);
      function slide([x, y], ms, exit) {
        const zero = '0% 0%';
        function move(node, sign, delay) {
          const pos = x * sign + '% ' + y * sign + '%';
          go(node, { translate: exit ? [zero, pos] : [pos, zero] }, ms, delay, EASE);
        }
        if (!exit) move(lead, 1, 0);
        move(main, 1, exit ? 0 : gap);
        if (body) move(body, -1, exit ? 0 : gap);
        if (exit) move(lead, 1, gap);
      }
      slide(from, t);
      return { body, cover: t + gap, hold, out: q => { slide(to, q, true); return q + gap; } };
    }

    if (page === 'index') {
      const card = sheets('#bdd5ff', '#ffbad2', [101, 0], [-101, 0], 330);
      const u = Math.min(W * .1, 130);
      const p = path(card.body, `stroke="#1a1338" stroke-width="${wide ? 7 : 4}" d="M0 ${mid}H${W / 2 - u}l${u * .25} ${-u * .3}l${u * .25} ${u * .3}l${u * .3} ${-u * 1.5}l${u * .4} ${u * 2.3}l${u * .3} ${-u * .8}H${W}"`);
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len * .5} ${len * 1.5}`;
      go(p, { strokeDashoffset: [len * .5, -len] }, 460, t * .4, 'linear');
      return card;
    }
    /* 세계관 */
    if (page === 'world') {
      const card = sheets('#8fb4ec', '#1a1338', [0, 108], [0, -108], 640);
      if (!text) return card;
      const title = line(card.body, '#fff', mid - f * .5 + 'px');
      [...title.children].forEach((i, n) => go(i, { translate: ['0 .5em', '0 -.08em', '0 0'], opacity: [0, 1, 1], offset: [0, .6, 1] }, 280, t * .55 + n * 40));
      const N = 9, reflection = title.cloneNode(true);
      Object.assign(reflection.style, { color: '#8fb4ec', top: mid + f * .46 + 'px', transform: 'scaleY(-1)' });
      for (let k = 0; k < N; k++) {
        const q = k ? reflection.cloneNode(true) : reflection, A = (.07 + k * .035) * (k % 2 ? 1 : -1);
        q.style.clipPath = `inset(${100 - (k + 1) * 100 / N - .6}% -1em ${k * 100 / N}% -1em)`;
        card.body.append(q);
        go(q, [{ opacity: 0, translate: `${A * 1.6}em -50%` }, { opacity: .8 - k * .05, translate: `${-A}em -50%`, offset: .35 }, { translate: `${A * .45}em -50%`, offset: .68 }, { opacity: .7 - k * .06, translate: '0 -50%' }], 460, t * .6 + k * 8, 'ease-in-out');
      }
      return card;
    }
    /* 도입부 */
    if (page === 'starts') {
      const leaves = [0, 1].map(k => {
        const edge = k ? 'right' : 'left';
        const door = div(s, 'tg-leaf', { [edge]: 0, transformOrigin: (k ? 100 : 0) + '% 50%' });
        const knob = el('span', 'tg-knob', { [k ? 'left' : 'right']: 'clamp(14px,2.4vw,44px)' });
        door.append(el('span', 'tg-frame'), el('span', 'tg-frame is-low'), knob);
        if (text) {
          const body = div(door, 'tg-body', { width: W + 'px', [edge]: 0 });
          [...line(body).children].forEach((i, n) => go(i, pop(.55), 260, t * .75 + n * 55));
        }
        go(door, { transform: [`translateX(${k ? 101 : -101}%)`, 'translateX(0)'] }, t, 0, EASE);
        return door;
      });
      return { cover: t, hold: 560, out(q) {
        leaves.forEach((d, k) => go(d, { transform: ['perspective(1600px) rotateY(0)', `perspective(1600px) rotateY(${k ? -92 : 92}deg)`] }, q + 60, 0, 'cubic-bezier(.501,0,.303,1)'));
        return q + 60;
      } };
    }
    /* 주변 인물 */
    if (page === 'npc') {
      const card = sheets('#ffbad2', '#bdd5ff', [0, -101], [0, -101], 620);
      if (!text) return card;
      const chars = [...text.replaceAll(' ', '')], cw = Math.min(f * 1.3, W * .2), step = cw * 1.17;
      const x0 = W / 2 - step * chars.length / 2, top = mid - cw * .62;
      let d = `M0 ${top - cw * .5}`;
      chars.forEach((c, k) => {
        const y = top + (k % 2 ? cw * .14 : 0), R = [-6, 4, -3, 6][k % 4];
        const g = el('i', 'tg-tag', {
          left: x0 + step * k + (step - cw) / 2 + 'px', top: y + 'px',
          width: cw + 'px', height: cw * 1.1 + 'px', fontSize: cw * .7 + 'px', lineHeight: 1
        });
        g.textContent = c; card.body.append(g);
        d += `L${x0 + step * (k + .5)} ${y + 1}`;
        go(g, { opacity: [0, 1, 1], scale: [1.5, .97, 1], rotate: [R * 4 + 'deg', -R * 1.5 + 'deg', R + 'deg'] }, 300, t * .7 + k * 48);
      });
      const cord = path(card.body, `pathLength="1" stroke="#ed4f86" stroke-width="${Math.max(3, cw * .025)}" stroke-dasharray="1 1" d="${d}L${W} ${top - cw * .4}"`);
      go(cord, { strokeDashoffset: [1, 0] }, 300, t + 50, EASE);
      return card;
    }
    /* 이용 가이드 */
    if (page === 'guide') {
      const colors = ['#ffbad2', '#bdd5ff', '#ffefb8', '#ffbad2', '#bdd5ff'];
      const marks = colors.map((background, k) => {
        const mark = div(s, 'tg-mark', { top: k * 100 / colors.length + '%', height: 100 / colors.length + .3 + '%', background });
        go(mark, spread, t, k * 24, EASE);
        return mark;
      });
      const title = text && line(s);
      if (title) [...title.children].forEach((i, n) => go(i, pop(.5, 1.9, .94), 220, t * .8 + n * 42));
      return { cover: t + 96, hold: 560, out(q) {
        if (title) go(title, { clipPath: ['inset(-20% -5% -20% 0)', 'inset(-20% -5% -20% 105%)'] }, q * .8, 55, EASE);
        marks.forEach((m, k) => { m.style.transformOrigin = '100% 50%'; go(m, shrink, q, k * 24, EASE); });
        return q + 96;
      } };
    }
    /* 플레이리스트 */
    const N = wide ? 24 : 12, seed = k => .5 + .5 * Math.sin(k * 2.4 + Math.cos(k * 5.1) * 2);
    const cols = Array.from({ length: N }, (_, k) => {
      const col = div(s, 'tg-col', { left: k * 100 / N + '%', width: 100 / N + .1 + '%' });
      go(col, { translate: ['0 101%', '0 0'] }, t, seed(k) * 80, EASE);
      return col;
    });
    let letters;
    if (text) {
      cols.forEach((c, k) => {
        const bar = div(c, 'tg-eq', { background: k % 2 ? '#ed7fa8' : '#7ea6ee' });
        const levels = [1, 2, 3].map(q => `1 ${(.2 + .8 * seed(k + q * 7.7)).toFixed(2)}`);
        go(bar, { scale: ['1 .1', ...levels, '1 .3'] }, 640, t * .6, 'ease-in-out');
      });
      letters = [...line(s, '#1a1338', '44%').children];
      letters.forEach((i, n) => {
        const a = 1.12 + .22 * seed(n), b = .7 + .2 * seed(n + 3);
        go(i, { scale: ['1 0', `1 ${a}`, `1 ${b}`, `1 ${a - .08}`, '1 1'], offset: [0, .26, .5, .74, 1] }, 480, t * .7 + n * 22);
      });
    }
    return { cover: t + 80, hold: 660, out(q) {
      letters?.forEach(i => {
        i.style.transformOrigin = '50% 0';
        go(i, { scale: ['1 1', '1 0'], opacity: [1, 1] }, q * .5, 0, IN);
      });
      cols.forEach((c, k) => go(c, { translate: ['0 0', '0 -101%'] }, q, seed(k + 4) * 80, EASE));
      return q + 80;
    } };
  }

  async function ready(page, card) {
    const start = performance.now();
    while (stage === card && performance.now() - start < 2600) {
      try {
        const view = window.IGActiveContentFrame?.();
        if (view && !view.hidden && view.contentWindow.location.pathname.includes(page + '.html')) break;
      } catch { break; }
      await wait(16);
    }
  }

  async function play(replay = false) {
    const link = nav.querySelector('a[aria-current="page"]');
    const page = link?.getAttribute('href')?.match(/(index|world|starts|npc|guide|music)\.html/)?.[1];
    if (!page || (replay ? stage : page === last)) return;
    const full = replay || !memo[page];
    if (!replay) {
      const first = last === null; last = page;
      if (first && page === 'index') return;
      memo[page] = 1;
    }
    const old = stage, W = document.documentElement.clientWidth, H = innerHeight;
    const text = full && page !== 'index' ? link.textContent.trim() : '';
    let open;
    if (!replay) window.IGTypeHold = new Promise(resolve => { open = resolve; });
    const card = stage = overlay(document.body, 'tg-stage tg-card');
    const motion = scene(page, card, W, H, text, full ? 210 : 150), start = performance.now();
    await wait(motion.cover);
    old?.remove(); open?.();
    if (stage !== card) return;
    if (!replay) {
      await wait(2600, ready(page, card));
      if (stage !== card) return;
      await wait(200, frame().then(frame));
    }
    if (full && stage === card) await wait(motion.hold - (performance.now() - start));
    if (stage !== card) return;
    await wait(motion.out(full ? 230 : 170));
    if (stage === card) { card.remove(); stage = null; window.IGTypeHold = null; }
  }
  new MutationObserver(() => play()).observe(nav, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current'] });
  play();
  window.IGTypeCard = () => { play(true); };
})();
