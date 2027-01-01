/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  if (window.IG_FRAME_SHELL || window.CR_FRAME_SHELL) return;
  const start = () => {
    const detail = document.getElementById('npc-detail');
    if (!detail) return;
    const desktop = matchMedia('(min-width:1040px)');
    let current, resize, pending = 0;
    const fit = () => {
      pending = 0;
      if (!current?.isConnected) return;
      if (!desktop.matches) { current.style.removeProperty('--npc-portrait-column'); return; }
      const figure = current.querySelector('.npc-photo'), slot = current.querySelector('.npc-photo-slot'), intro = current.querySelector('.npc-intro');
      if (!figure || !slot || !intro) return;
      const frameStyle = getComputedStyle(figure), slotStyle = getComputedStyle(slot);
      const frameWidth = parseFloat(frameStyle.width), frameHeight = parseFloat(frameStyle.height);
      const slotWidth = parseFloat(slotStyle.width), slotHeight = parseFloat(slotStyle.height);
      const rightHeight = intro.getBoundingClientRect().height;
      if (!(slotWidth > 0 && slotHeight > 0 && rightHeight > 0)) return;
      const extraWidth = frameWidth - slotWidth, extraHeight = frameHeight - slotHeight;
      const width = Math.min(240, Math.max(1, (rightHeight - extraHeight) * slotWidth / slotHeight + extraWidth));
      if (Math.abs(width - frameWidth) > .25) current.style.setProperty('--npc-portrait-column', width.toFixed(4) + 'px');
    };
    const schedule = () => { if (!pending) pending = requestAnimationFrame(fit); };
    const attach = () => {
      resize?.disconnect();
      current = detail.querySelector('.npc-preview');
      const intro = current?.querySelector('.npc-intro');
      if (intro) { resize = new ResizeObserver(schedule); resize.observe(intro); schedule(); }
    };
    new MutationObserver(attach).observe(detail, { childList: true });
    desktop.addEventListener('change', schedule);
    document.fonts.ready.then(schedule);
    attach();
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start, { once: true }) : start();
})();
