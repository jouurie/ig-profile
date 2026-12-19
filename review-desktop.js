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
    const film = document.querySelector('.film');
    const scenes = window.IG_CONTENT?.openings;
    if (!film || scenes?.length !== 7) return;
    const browser = document.createElement('div');
    browser.className = 'scene-browser';
    browser.innerHTML = '<div class="scene-feature"><div class="scene-picture"><img class="scene-image" alt=""><button class="read-scene" type="button" aria-haspopup="dialog">전문 보기</button></div><div class="scene-caption"></div></div><div class="scene-picker" role="group" aria-label="도입부 선택"></div>';
    const photo = browser.querySelector('.scene-image');
    const read = browser.querySelector('.read-scene');
    const picker = browser.querySelector('.scene-picker');
    const caption = browser.querySelector('.scene-caption');
    const captionLayers = scenes.map(scene => {
      const layer = document.createElement('div');
      layer.className = 'scene-caption-copy';
      const title = document.createElement('h3');
      const description = document.createElement('p');
      title.textContent = scene.name;
      description.textContent = scene.description;
      layer.append(title, description);
      caption.prepend(layer);
      return layer;
    });
    let selected = 0;
    const select = index => {
      selected = index;
      const scene = scenes[index];
      captionLayers.forEach((layer, i) => {
        const current = i === index;
        layer.inert = !current;
        layer.setAttribute('aria-hidden', String(!current));
      });
      photo.src = scene.image;
      photo.alt = scene.name;
      read.setAttribute('aria-label', scene.name + ' 전문 보기');
      [...picker.querySelectorAll('.scene-choice')].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    };
    scenes.forEach((scene, index) => {
      const tile = document.createElement('article');
      tile.className = 'scene-tile';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'scene-choice';
      button.style.setProperty('--scene-picker-image', 'url(' + JSON.stringify(scene.image) + ')');
      const label = document.createElement('span');
      label.className = 'scene-picker-label';
      label.textContent = scene.name;
      button.append(label);
      button.addEventListener('mousedown', event => {
        if (event.button === 0) event.preventDefault();
      });
      button.addEventListener('click', event => {
        select(index);
        if (event.detail === 0) button.focus({preventScroll: true});
      });
      tile.append(button);
      picker.append(tile);
    });
    picker.addEventListener('keydown', event => {
      const buttons = [...picker.querySelectorAll('.scene-choice')];
      const current = buttons.indexOf(document.activeElement);
      if (current < 0) return;
      let next = current;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % buttons.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current + buttons.length - 1) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      select(next);
      buttons[next].focus({preventScroll: true});
    });
    read.addEventListener('click', () => window.IGRequestOpeningPreview?.(selected, scenes[selected].name, read));
    const fallback = film.querySelector('#opening-list');
    const cards = [...(fallback?.children ?? [])];
    select(Math.max(0, cards.findIndex(card => card.dataset.igOpeningSelected === 'true')));
    caption.setAttribute('aria-live', 'polite');
    film.prepend(browser);
    // The fallback stays available if this renderer cannot mount.
    fallback?.remove();
    film.parentElement.querySelector(':scope > .opening-detail')?.remove();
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
