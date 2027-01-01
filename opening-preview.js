/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* The selected opening and its illustration share one reader. */
(() => {
  'use strict';
  const ids = ['plot1', 'plot2', 'plot3', 'plot4', 'plot5', 'plot6', 'plot_auto_intro'];
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const markedText = (host, text) => text.split(/(\{\{user\}\})/g).forEach(chunk => {
    host.append(chunk === '{{user}}' ? element('mark', 'ig-opening-user', chunk) : document.createTextNode(chunk));
  });

  if (window.IG_FRAME_SHELL) {
    let dialog, title, content, close, opener, openerFrame, saved;
    function restore() {
      if (!saved) return;
      saved.forEach(item => { item.document.documentElement.style.overflow = item.html; item.document.body.style.overflow = item.body; });
      saved = null;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      openerFrame?.postMessage({ type: 'ig-opening-preview-focus' }, '*');
      openerFrame = null;
    }
    function dismiss() { if (dialog?.open) dialog.close(); restore(); }
    function create() {
      if (dialog) return;
      dialog = element('dialog', 'ig-opening-preview');
      dialog.setAttribute('aria-labelledby', 'ig-opening-preview-title');
      const header = element('header', 'ig-opening-preview-head');
      title = element('h2');
      title.id = 'ig-opening-preview-title';
      close = element('button', 'ig-opening-preview-close', '×');
      close.type = 'button';
      close.setAttribute('aria-label', '미리보기 닫기');
      close.addEventListener('click', dismiss);
      header.append(title, close);
      content = element('div', 'ig-opening-preview-content');
      dialog.append(header, content);
      document.body.append(dialog);
      dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
      dialog.addEventListener('close', restore);
      dialog.addEventListener('click', event => {
        const box = dialog.getBoundingClientRect();
        if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dismiss();
      });
    }
    function open(index, name, trigger, frame) {
      if (!Number.isInteger(index) || !ids[index] || document.querySelector('dialog[open]')) return;
      const source = window.IGOpeningPreviews?.[ids[index]];
      if (!source) return;
      create();
      opener = trigger;
      openerFrame = frame;
      title.textContent = name;
      const scene = window.IG_CONTENT.openings[index];
      const plate = element('img', 'ig-opening-reader-plate');
      plate.src = scene.image;
      plate.alt = name;
      plate.width = 1536;
      plate.height = 1024;
      const prose = element('div', 'ig-opening-preview-prose');
      // Render only the two explicitly supported canonical components.
      const text = source.replace(/<!--[\s\S]*?-->/g, '').replace(/(?:\r?\n)[ \t]*---[ \t]*\s*$/, '');
      const pattern = /<IGyeolIntroGuide\s*\/>|<Messenger\s+rawContent="[^"]*"\s*\/>/g;
      let cursor = 0, match;
      while ((match = pattern.exec(text))) {
        markedText(prose, text.slice(cursor, match.index));
        const frame = element('iframe', 'ig-opening-component');
        const intro = match[0].startsWith('<IGyeolIntroGuide');
        frame.title = intro ? '자유 도입부 안내 미리보기' : '메신저 미리보기';
        frame.src = 'component-preview/' + (intro ? 'intro' : 'messenger') + '.html?v=20261024-preview1';
        frame.setAttribute('scrolling', 'no');
        prose.append(frame);
        cursor = pattern.lastIndex;
      }
      markedText(prose, text.slice(cursor));
      const header = title.parentElement;
      header.querySelector('.ig-opening-reader-plate')?.remove();
      if (!prose.textContent.trim() && prose.querySelector('iframe')) {
        header.insertBefore(plate, close);
      } else {
        prose.prepend(plate);
      }
      content.replaceChildren(prose);
      const documents = new Set([document, ...(trigger ? [trigger.ownerDocument] : [])]);
      saved = [...documents].map(doc => ({ document: doc, html: doc.documentElement.style.overflow, body: doc.body.style.overflow }));
      documents.forEach(doc => { doc.documentElement.style.overflow = 'hidden'; doc.body.style.overflow = 'hidden'; });
      dialog.showModal();
      content.scrollTop = 0;
      close.focus({ preventScroll: true });
    }
    window.addEventListener('message', event => {
      if (event.data?.type === 'ig-opening-preview-open' && location.protocol === 'file:') {
        const activeFrame = window.IGActiveContentFrame?.();
        if (event.origin !== 'null' || event.source !== activeFrame?.contentWindow) return;
        const index = event.data.index;
        const scene = Number.isInteger(index) && window.IG_CONTENT?.openings[index];
        if (scene) open(index, scene.name, null, event.source);
        return;
      }
      if (event.origin !== window.location.origin || event.data?.type !== 'ig-component-height') return;
      content?.querySelectorAll('iframe.ig-opening-component').forEach(frame => {
        if (event.source === frame.contentWindow && Number.isFinite(event.data.height)) frame.style.height = Math.max(100, Math.min(6000, event.data.height)) + 'px';
      });
    });
    window.IGOpeningPreview = { open };
    return;
  }

  let pendingTrigger;
  window.IGRequestOpeningPreview = (index, name, trigger) => {
    if (location.protocol !== 'file:') {
      parent.IGOpeningPreview?.open(index, name, trigger);
      return;
    }
    pendingTrigger = trigger;
    parent.postMessage({ type: 'ig-opening-preview-open', index }, '*');
  };
  window.addEventListener('message', event => {
    if (event.source === parent && event.data?.type === 'ig-opening-preview-focus') {
      pendingTrigger?.focus({ preventScroll: true });
      pendingTrigger = null;
    }
  });

  const list = document.getElementById('opening-list');
  const data = window.IG_CONTENT?.openings;
  if (!list || data?.length !== 7 || list.children.length !== 7) return;
  let selected = 0;
  const cards = [...list.children].map((original, index) => {
    const card = element('article', original.className + ' ig-opening-card');
    card.dataset.plot = ids[index];
    card.dataset.igOpeningSelected = String(index === selected);
    card.setAttribute('aria-label', data[index].name);
    while (original.firstChild) card.append(original.firstChild);
    card.style.setProperty('--opening-image', 'url("' + data[index].image + '")');
    const preview = element('button', 'ig-opening-preview-button', '전문 보기');
    preview.type = 'button';
    preview.setAttribute('aria-label', data[index].name + ' 전문 보기');
    preview.setAttribute('aria-haspopup', 'dialog');
    card.append(preview);
    const open = event => {
      const box = card.getBoundingClientRect();
      if (location.protocol !== 'file:') parent.IGClickHearts?.burst(event?.detail ? event.clientX : box.left + box.width / 2, event?.detail ? event.clientY : box.top + box.height / 2, true);
      setChoice(selected === index ? -1 : index);
      list.parentElement.dispatchEvent(new CustomEvent('ig-opening-changed', {detail:selected}));
      window.IGRequestOpeningPreview(index, data[index].name, preview);
    };
    preview.addEventListener('click', event => { event.stopPropagation(); open(event); });
    original.replaceWith(card);
    return card;
  });
  function setChoice(index) {
    selected = index;
    cards.forEach((item, i) => { item.dataset.igOpeningSelected = String(i === selected); });
    document.getElementById('opening-name').textContent = selected < 0 ? '어디에서 시작할까요?' : data[selected].name;
    document.getElementById('opening-copy').textContent = selected < 0 ? '도입부를 선택하면 자세한 상황을 확인할 수 있습니다.' : data[selected].description;
  }
  list.parentElement.addEventListener('ig-opening-choice', event => {
    if (Number.isInteger(event.detail) && data[event.detail]) setChoice(event.detail);
  });
})();
