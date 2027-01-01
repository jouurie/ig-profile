/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Decorative symbols stay inside a reserved strip above the navigation. */
(() => {
  'use strict';
  if (window.IG_FRAME_CONTENT) return;
  const shell = document.querySelector('.site-shell');
  const header = shell && shell.querySelector('header');
  if (!header || shell.querySelector('.ig-delight-ribbon')) return;
  const ribbon = document.createElement('div');
  ribbon.className = 'ig-delight-ribbon';
  ribbon.setAttribute('aria-hidden', 'true');
  const track = document.createElement('div');
  track.className = 'ig-ribbon-track';
  for (let i = 0; i < 2; i++) {
    const copy = document.createElement('span');
    copy.textContent = '✦  ♡  ·  ✧  ·  ♡  ✦  ·  '.repeat(8);
    track.append(copy);
  }
  ribbon.append(track);
  header.before(ribbon);
})();

/* Click hearts live above the persistent header and survive content navigation. */
(() => {
  'use strict';
  const inContent = window.IG_FRAME_CONTENT === true;
  let burst;
  if (!inContent) {
    const layer = document.createElement('div');
    layer.className = 'ig-click-hearts';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    let last = -Infinity;
    burst = (x, y, fromContent = false) => {
      if (document.hidden || !Number.isFinite(x) || !Number.isFinite(y)) return;
      const now = performance.now();
      if (now - last < 100) return;
      last = now;
      if (fromContent) {
        const view = window.IGActiveContentFrame?.() || document.getElementById('ig-content-frame'), box = view?.getBoundingClientRect();
        if (!box) return;
        const big = box.width / view.offsetWidth || 1;
        x = box.left + x * big; y = box.top + y * big;
      }
      for (let i = 0; i < 9; i++) {
        if (layer.childElementCount >= 36) layer.firstElementChild.remove();
        const particle = document.createElement('span');
        const angle = i * 137.5 * Math.PI / 180;
        const distance = 36 + (i % 3) * 15;
        particle.textContent = ['♥', '✦', '♡', '✧'][i % 4];
        particle.style.left = x + 'px'; particle.style.top = y + 'px';
        particle.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
        particle.style.setProperty('--dy', Math.sin(angle) * distance - 20 + 'px');
        particle.style.setProperty('--spin', (i % 2 ? 42 : -42) + 'deg');
        particle.style.setProperty('--tone', ['var(--pink)', 'var(--blue)', 'var(--muted)'][i % 3]);
        particle.style.setProperty('--size', 16 + i % 3 * 3 + 'px');
        particle.addEventListener('animationend', () => particle.remove(), { once: true });
        layer.append(particle);
      }
    };
    window.IGClickHearts = { burst };
    addEventListener('message', event => {
      const frame = (window.IGActiveContentFrame?.() || document.getElementById('ig-content-frame'));
      if (event.source !== frame?.contentWindow || (location.protocol !== 'file:' && event.origin !== location.origin)) return;
      if (event.data?.type === 'ig-click-hearts') burst(event.data.x, event.data.y, true);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) layer.replaceChildren(); });
  }
  document.addEventListener('click', event => {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const control = event.target.closest('button,a[href],summary,[role="button"],[role="tab"]');
    if (!control || control.matches(':disabled,[data-ig-locked="true"]') ||
        control.closest('[aria-disabled="true"],[hidden],[inert],.npc-reader-navigation')) return;
    const box = control.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    if (!inContent) { burst(x, y); return; }
    try { if (parent.IGClickHearts) { parent.IGClickHearts.burst(x, y, true); return; } } catch {}
    parent.postMessage({ type: 'ig-click-hearts', x, y }, location.protocol === 'file:' ? '*' : location.origin);
  }, { capture: true, passive: true });
})();

/* Role-accurate touch/pen press state without sticky hover or false scroll flashes. */
(() => {
  'use strict';
  const interactiveSelector = 'button,a[href],summary,[role="button"],[role="tab"],input[type="range"],img[data-ig-zoom]';
  let pressed = null, start = null, releaseTimer = 0;

  function clear() {
    clearTimeout(releaseTimer);
    releaseTimer = 0;
    if (pressed) pressed.removeAttribute('data-ig-press');
    pressed = null;
    start = null;
  }

  function findInteractive(target) {
    if (!(target instanceof Element)) return null;
    const node = target.closest(interactiveSelector);
    if (!node || node.matches(':disabled,[data-ig-locked="true"]') || node.closest('[aria-disabled="true"],[hidden],[inert]')) return null;
    return node;
  }

  document.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    clear();
    const node = findInteractive(event.target);
    if (!node) return;
    pressed = node;
    start = { x: event.clientX, y: event.clientY };
    pressed.setAttribute('data-ig-press', 'true');
  }, { passive: true, capture: true });

  document.addEventListener('pointermove', event => {
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) clear();
  }, { passive: true, capture: true });

  document.addEventListener('pointerup', () => {
    if (!pressed) return;
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(clear, 130);
  }, { passive: true, capture: true });

  document.addEventListener('pointercancel', clear, { passive: true, capture: true });
  document.addEventListener('scroll', clear, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  addEventListener('blur', clear);
  addEventListener('pagehide', clear);
})();
