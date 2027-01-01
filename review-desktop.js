/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  const breakpoint = '(min-width: 1200px)';
  if (window.IG_FRAME_SHELL) {
    const ribbon = document.querySelector('.ig-delight-ribbon');
    const track = ribbon?.querySelector('.ig-ribbon-track');
    if (track && track.firstElementChild) {
      // Keep the original motif and drift speed across the entire viewport.
      const motif = track.firstElementChild.textContent;
      const width = track.firstElementChild.getBoundingClientRect().width;
      const fill = () => {
        if (!width) return;
        const repeats = Math.max(1, Math.ceil((ribbon.clientWidth + 1) / width));
        if (track.dataset.repeats === String(repeats)) return;
        for (const part of track.children) part.textContent = motif.repeat(repeats);
        track.style.animationDuration = (42 * repeats) + 's';
        track.dataset.repeats = String(repeats);
      };
      new ResizeObserver(fill).observe(ribbon);
      fill();
    }
    return;
  }
  if (!window.IG_FRAME_CONTENT) return;

  function createSceneBrowser() {
    const source = document.querySelector('#scene-template');
    const choice = document.querySelector('#scene-tile-template');
    const scenes = window.IG_CONTENT?.openings;
    if (!source || !choice || !scenes?.length) return;

    const browser = source.content.firstElementChild.cloneNode(true);
    const photo = browser.querySelector('.scene-image');
    const read = browser.querySelector('.read-scene');
    const picker = browser.querySelector('.scene-picker');
    const summary = browser.querySelector('.scene-summary');
    const code = browser.querySelector('.scene-band b');
    const position = browser.querySelector('.scene-band span');
    const number = n => String(n).padStart(2, '0');
    const label = i => i === scenes.length - 1 ? 'FREE' : number(i + 1);
    const fallback = document.getElementById('opening-list');
    let selected = -1;

    // Sharing one grid cell keeps the longest caption from moving the cards.
    const layers = scenes.map(scene => {
      const layer = document.createElement('div');
      layer.className = 'scene-caption-copy';
      const title = document.createElement('h3');
      const description = document.createElement('p');
      title.textContent = scene.name;
      description.textContent = scene.description;
      layer.append(title, description);
      summary.append(layer);
      return layer;
    });

    function select(index) {
      if (index === selected) return;
      selected = index;
      const scene = scenes[index];
      buttons.forEach((button, i) => {
        const current = i === selected;
        if (button.getAttribute('aria-pressed') !== String(current)) button.setAttribute('aria-pressed', String(current));
        layers[i].inert = !current;
        layers[i].setAttribute('aria-hidden', String(!current));
      });
      photo.src = scene.image;
      photo.alt = scene.name;
      if (photo.hasAttribute('data-ig-zoom')) photo.setAttribute('aria-label', scene.name + ' 크게 보기');
      code.textContent = label(index);
      position.textContent = number(index + 1) + ' / ' + number(scenes.length);
      read.setAttribute('aria-label', scene.name + ' 전문 보기');
    }

    const buttons = scenes.map((scene, index) => {
      const tile = choice.content.firstElementChild.cloneNode(true);
      const button = tile.querySelector('button');
      const thumb = button.querySelector('img');
      if (index === scenes.length - 1 && matchMedia('(max-width: 700px)').matches) {
        // Keep the label centered if the wide thumbnail is slow or unavailable.
        thumb.style.display = 'none';
        thumb.addEventListener('load', () => thumb.style.removeProperty('display'), { once: true });
      }
      thumb.src = scene.image;
      button.setAttribute('aria-controls', 'scene-feature');
      button.querySelector('b').textContent = label(index);
      button.querySelector('.scene-picker-label').textContent = scene.name;
      button.addEventListener('mousedown', event => {
        if (event.button === 0) event.preventDefault();
      });
      button.addEventListener('click', event => {
        select(index);
        if (!event.detail) {
          button.focus({preventScroll: true});
          return;
        }
        // The last row can be a full screen below the selected photograph.
        const feature = browser.querySelector('.scene-feature');
        const top = feature.getBoundingClientRect().top;
        if (top < -12) window.pageGlide?.(document.scrollingElement, {top: scrollY + top - 20});
      });
      picker.append(tile);
      return button;
    });
    picker.addEventListener('keydown', event => {
      const current = buttons.indexOf(document.activeElement);
      if (current < 0) return;
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % buttons.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current + buttons.length - 1) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      select(next);
      buttons[next].focus({preventScroll: true});
      buttons[next].scrollIntoView({block: 'nearest', behavior: 'instant'});
    });
    read.addEventListener('click', () => window.IGRequestOpeningPreview(selected, scenes[selected].name, read));
    select(Math.max(0, [...fallback.children].findIndex(card => card.dataset.igOpeningSelected === 'true')));
    fallback.replaceWith(browser);
    document.querySelector('#start > .opening-detail')?.remove();
  }

  const directory = document.querySelector('#npc-list');
  const person = document.querySelector('#npc-detail');
  let portrait, observer;
  if (directory && person) {
    const fitDirectory = () => {
      if (!portrait) return;
      const rect = portrait.getBoundingClientRect();
      const offset = rect.top - person.getBoundingClientRect().top;
      if (rect.height > 0) {
        directory.style.setProperty('--folder-span', rect.height + 'px');
        directory.style.setProperty('--folder-offset', Math.max(0, offset) + 'px');
      }
    };
    observer = new ResizeObserver(fitDirectory);
    const watchPortrait = () => {
      observer.disconnect();
      portrait = person.querySelector('.npc-photo');
      if (portrait) {
        observer.observe(portrait);
        fitDirectory();
      } else {
        directory.style.removeProperty('--folder-span');
        directory.style.removeProperty('--folder-offset');
      }
    };
    new MutationObserver(watchPortrait).observe(person, {childList:true});
    watchPortrait();
  }

  document.documentElement.classList.add('ig-responsive-route');
  if (!document.querySelector('#npc-list [aria-pressed="true"]')) {
    document.querySelector('#npc-list .npc-folder')?.click();
  }
  createSceneBrowser();

  function apply(wide) {
    document.documentElement.classList.toggle('ig-wide-route', wide);
  }
  const localLayout = matchMedia(breakpoint);
  apply(localLayout.matches);
  localLayout.addEventListener('change', event => apply(event.matches));
})();
