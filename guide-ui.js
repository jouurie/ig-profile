/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';if(window.IG_FRAME_SHELL)return;
  const d = window.IG_CONTENT, extra = window.IG_SUPPLEMENT;
  const $ = s => document.querySelector(s);
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const source = name => extra.find(x => x.name === name).text.replace(/\r/g, '');
  const guide = name => d.guides.find(x => x.name === name).lines;
  function labeledText(host, text) {
    text = text.replace(/^\s*(?:\[추천\]|추천\s*:)\s*/, '');
    const label = text.match(/^([^:\n]{1,32}:)(\s*)/);
    if (label && !/^https?:$/i.test(label[1])) { host.append(make('strong', 'guide-copy-label', label[1]), document.createTextNode(text.slice(label[1].length))); }
    else host.append(document.createTextNode(text));
  }
  const paragraphs = (host, text) => text.split(/\n+/).filter(Boolean).forEach(line => { const note = /^\s*↳/.test(line), p = make('p', note ? 'guide-subnote' : ''); labeledText(p, line.replace(/^\s*↳[\s\u00a0]*/, '')); host.append(p); });
  function card(title, text, cls = '') { const c = make('article', 'guide-card ' + cls); c.append(make('h3', '', title)); if (text) paragraphs(c, text); return c; }
  const topicTitle = title => make('h2', 'guide-topic-heading', title);
  function list(host, items) { const ul = make('ul', 'guide-list'); items.forEach(text => { const note = /^\s*↳/.test(text), item = make(note ? 'p' : 'li', note ? 'guide-subnote' : ''); labeledText(item, text.replace(/^\s*↳[\s\u00a0]*/, '')); if (note && ul.lastElementChild) ul.lastElementChild.append(item); else ul.append(item); }); host.append(ul); }
  function disclosure(title, open = false) { const node = make('details', 'guide-disclosure'); node.open = open; node.append(make('summary', '', title)); const body = make('div', 'disclosure-body'); node.append(body); return { node, body }; }
  function copyBlock(title, content, badge = '') {
    const node = card(title, '', 'copy-card'), heading = node.querySelector('h3'), header = make('div', 'copy-card-header');
    if (badge === '선택') node.classList.add('is-optional');
    const name = make('div', 'copy-card-name'); name.append(heading);
    header.append(name);
    if (badge === '선택') name.append(make('span', 'copy-card-badge is-optional', badge));
    const pre = make('pre', 'copy-content', content), button = make('button', 'copy-button', '내용 복사');
    button.type = 'button'; button.setAttribute('aria-label', title + ' 내용 복사');
    button.addEventListener('click', async () => { try { await navigator.clipboard.writeText(content); button.textContent = '복사됨'; } catch { const range = document.createRange(); range.selectNodeContents(pre); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); button.textContent = '선택됨 · Ctrl+C'; } });
    header.append(button); node.append(header, pre); return node;
  }
  function settingsPath(text) {
    const path = make('ol', 'settings-path');
    text.split(' → ').forEach(step => path.append(make('li', '', step)));
    return path;
  }
  function externalGuideRow(title, url) {
    const link = make('a', 'guide-external-row');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(make('span', 'guide-external-title', title), make('span', 'guide-external-action', '열기'));
    return link;
  }
  function alignBookmarkHeading(){
    const expected=active,heading=panel.querySelector('.settings-platform-title')||panel.querySelector('h2,h3')||panel;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(active!==expected||!heading.isConnected)return;
      const offset=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;

      heading.tabIndex=-1;heading.focus({preventScroll:true});
      window.scrollTo({top:Math.max(0,heading.getBoundingClientRect().top+scrollY-offset),behavior:'instant'});
    }));
  }
  function disclosureLink(label, id) {
    const a = make('a', 'guide-inline-link'); a.href = '#' + id;
    a.dataset.visualRole = 'inline-reference';
    const firstSpace = label.indexOf(' '), end = firstSpace === -1 ? label.length : firstSpace;
    a.append(make('span', 'guide-bookmark-lead', label.slice(0, end)), document.createTextNode(label.slice(end)));
    a.addEventListener('click', event => {
      event.preventDefault(); select(id === 'guide-output' ? 'output' : id === 'guide-recommended' ? 'recommended' : id === 'guide-memory' ? 'memory' : 'models');
      alignBookmarkHeading();
    });
    return a;
  }
  function settingsList(host, items) {
    const ul = make('ul', 'guide-list');
    items.forEach(raw => {
      const note = /^\s*↳/.test(raw), line = raw.replace(/^\s*↳[\s\u00a0]*/, ''), item = make(note ? 'p' : 'li', note ? 'guide-subnote' : '');
      const reference = line.match(/(?:하단\s*)?\[\s*⭐?\s*출력 가이던스\s*\]/);
      if (reference) { labeledText(item, line.slice(0, reference.index)); item.append(disclosureLink('출력 가이던스', 'guide-output'), document.createTextNode(line.slice(reference.index + reference[0].length))); }
      else labeledText(item, line);
      if (note && ul.lastElementChild) ul.lastElementChild.append(item); else ul.append(item);
    });
    host.append(ul);
  }
  function rowsFromBlock(block) {
    block=block.replace(/엘린 FREE(?! 4,096)/g,'FREE');
    const lines = block.split('\n').slice(1), rows = [];
    lines.forEach(line => { if (!line.trim()) return; if (line.startsWith('↳')) { if (rows.length) rows[rows.length - 1].notes.push(line.slice(1).trim()); return; } const at = line.indexOf(':'); rows.push({ label: at >= 0 ? line.slice(0, at) : '', value: at >= 0 ? line.slice(at + 1).trim() : line, notes: [] }); });
    return rows;
  }
  function recommendedModelText(tag, className, text, includeFlash37 = false, nody = false) {
    const node = make(tag, className), pattern = nody ? /(?:Gemini )?Helium|(?:Gemini )?4 (?:Argon|Carbon|Neon)|(?:Claude )?Opus(?: \d+(?:\.\d+)*)?|GPT[ -]5\.6 Sol/g : includeFlash37 ? /(?:Gemini )?3\.7 Flash|(?:Gemini )?3\.8 Flash|(?:Gemini )?4 (?:Argon|Carbon|Hydrogen)|(?:Claude )?Opus(?: \d+(?:\.\d+)*)?|GPT[ -]5\.6 Sol/g : /(?:Gemini )?3\.8 Flash|(?:Gemini )?4 (?:Argon|Carbon|Hydrogen)|(?:Claude )?Opus(?: \d+(?:\.\d+)*)?|GPT[ -]5\.6 Sol/g;
    const mark = (host, copy) => {
      let end = 0;
      for (const match of copy.matchAll(pattern)) {
        host.append(document.createTextNode(copy.slice(end, match.index)), make('mark', 'model-recommended', match[0]));
        end = match.index + match[0].length;
      }
      host.append(document.createTextNode(copy.slice(end)));
    };
    text.split(/( \/ |: | 또는 )/).forEach((part, i) => {
      if (i % 2) { node.append(document.createTextNode(part.replace(' /', '\u00a0/'))); return; }
      if (!/^(?:Gemini|Claude|GPT|GLM|Opus|DeepSeek|Kimi|\d)/.test(part) || part.length > 24) { mark(node, part); return; }
      const name = make('span', 'model-name'); mark(name, part); node.append(name);
    });
    return node;
  }

  function settingExplanation(text) {
    const explanation = make('div', 'guide-instructions');
    paragraphs(explanation, text);
    return explanation;
  }

  function modelValue(value, nody) {
    const separateAt = value.indexOf('별도 선택:');
    if (separateAt >= 0) {
      const group = make('div', 'model-value'), regular = value.slice(0, separateAt).replace(/\s*\/\s*$/, '').trim();
      if (regular) group.append(modelValue(regular, nody));
      const label = '별도 선택:', choice = recommendedModelText('div', 'model-separate-choice', value.slice(separateAt + label.length).trim(), false, nody);
      choice.prepend(make('span', 'model-separate-label', label), ' '); group.append(choice);
      return group;
    }
    if (!value.includes('↔')) return recommendedModelText('div', '', value, false, nody);
    const flow = make('div', 'model-flow');
    value.split('↔').forEach((part, i) => {
      const chip = recommendedModelText('span', 'model-flow-chip', part.trim(), false, nody);
      if (!i) { flow.append(chip); return; }
      const pair = make('span', 'model-flow-pair'); pair.append(make('span', 'model-flow-arrow', ' ↔ '), chip); flow.append(pair);
    });
    return flow;
  }
  function tableBlock(block, nody = false) {
    const title = block.split('\n')[0], section = make('section', 'guide-model-section'), table = make('table', 'guide-table'), body = make('tbody'), notes = [];
    if (title === '참고') section.classList.add('guide-model-reference');
    if(title==='운용')section.classList.add('guide-model-operation');
    if(title==='모델별 특징'||title==='모델별 특징 · 개별 추론')section.classList.add('guide-model-features');
    if (['모델별 추론값', '추론 조절'].includes(title)) section.classList.add('guide-reasoning-pairs');
    section.append(make('h3', '', title));
    rowsFromBlock(block).forEach(row => {
      if (title === '참고' && !row.label) { notes.push(row.value, ...row.notes); return; }
      const tr = make('tr'), th = recommendedModelText('th', '', row.label, true, nody), td = make('td');
      th.scope = 'row';
      const labelGroups={'자동으로 요약하기':['자동으로','요약하기'],'원문 줄바꿈 그대로':['원문 줄바꿈','그대로'],'내 캐릭터 대신하기':['내 캐릭터','대신하기'],'적극적인 사칭 플레이':['적극적인','사칭 플레이']};
      if(labelGroups[row.label]){th.replaceChildren();labelGroups[row.label].forEach((part,index)=>{if(index)th.append(document.createTextNode(' '));th.append(make('span','guide-label-part',part));});}
      const label = make('span', 'guide-table-label');
      label.append(...th.childNodes); th.append(label);
      if(section.classList.contains('guide-model-features')&&/^(?:Claude )?Opus$/.test(row.label)){
        [row.value,...row.notes].forEach(text=>{const match=text.match(/^((?:Claude )?Opus \d+(?:\.\d+)*):\s*(.*)$/);const line=make('div','model-opus-version');if(match){line.append(/^(?:Claude )?Opus (?:5|5\.5)$/.test(match[1])?recommendedModelText('span','model-opus-label',match[1]):make('span','model-opus-label',match[1]),document.createTextNode(': '+match[2]));}else line.textContent=text;td.append(line);});
      }else{td.append(section.classList.contains('guide-model-features') ? make('div', '', row.value) : modelValue(row.value, nody));if(title==='추론 조절')notes.push(...row.notes);else row.notes.forEach(n=>td.append(make('small','',n)));}
      tr.append(th, td); body.append(tr);
    });
    if (section.classList.contains('guide-reasoning-pairs')) {
      table.setAttribute('role', 'table');
      body.setAttribute('role', 'rowgroup');
      for (const row of body.rows) {
        row.setAttribute('role', 'row');
        row.cells[0].setAttribute('role', 'rowheader');
        row.cells[1].setAttribute('role', 'cell');
      }
    }
    table.append(body);
    if (title !== '참고' || body.rows.length) section.append(table);
    if (notes.length) {
      const notice = make('aside', 'guide-model-notes');
      if (title === '추론 조절') notice.append(make('h4', '', '기본값'));
      notes.forEach(text => notice.append(make('p', '', text))); section.append(notice);
    }
    return section;
  }

  const world = $('#world-content');
  if (world) {
    function worldHeading(id, title, caption) {
      const bar = make('div', 'section-heading');
      const heading = make('h2', '', '♥ ' + title);
      heading.id = id;
      bar.append(heading, make('span', '', caption));
      return bar;
    }
    const dossier = make('section', 'world-dossier');
    dossier.setAttribute('aria-labelledby', 'world-dossier-title');
    dossier.append(worldHeading('world-dossier-title', 'SETTING', '이결을 둘러싼 일상'));
    const panorama = world.previousElementSibling;
    if (panorama?.matches('.world-panorama')) {
      const stage = make('div', 'world-stage');
      stage.append(panorama);
      dossier.append(stage);
    }
    const lead = make('div', 'world-lead'); paragraphs(lead, source('세계관'));
    // 새 그림 자리: content.js 의 IG_IMAGE_SLOTS.worldRoom.src 가 비어 있으면 설명 글이 대신 나온다.
    const roomSlot = (window.IG_IMAGE_SLOTS || {}).worldRoom;
    if (roomSlot) {
      const intro = make('div', 'world-intro'), figure = make('figure', roomSlot.src ? 'world-room-photo' : 'world-room-photo image-slot');
      const investigation = $('#world-room-investigation');
      if (roomSlot.src && investigation) {
        const card = investigation.content.firstElementChild.cloneNode(true);
        card.querySelector('.world-room-original').src = roomSlot.src;
        const front = card.querySelector('.world-room-front'), back = card.querySelector('.world-room-back');
        card.addEventListener('click', () => {
          const revealed = card.getAttribute('aria-pressed') !== 'true';
          card.setAttribute('aria-pressed', String(revealed));
          front.setAttribute('aria-hidden', String(revealed));
          back.setAttribute('aria-hidden', String(!revealed));
          if (revealed) card.setAttribute('aria-describedby', 'world-room-device-caption');
          else card.removeAttribute('aria-describedby');
        });
        figure.append(card);
      } else if (roomSlot.src) { const img = make('img'); img.src = roomSlot.src; img.alt = roomSlot.alt; img.width = 1536; img.height = 1024; img.loading = 'lazy'; img.decoding = 'async'; figure.append(img); }
      else { figure.setAttribute('role', 'img'); figure.setAttribute('aria-label', roomSlot.alt + ' (그림 준비 중)'); figure.append(make('b', '', 'IMAGE · 3:2'), make('span', '', roomSlot.note)); }
      intro.append(lead, figure); dossier.append(intro);
    } else dossier.append(lead);
    const photo = dossier.querySelector('.world-room-photo');

    const files = make('div', 'world-file-list');
    ['이결의 방', '생활 돌봄', '숨은 기록', '가족 그림자'].forEach((name, i) => {
      const file = make('article', 'world-file'), copy = make('div', 'world-file-copy');
      if (i === 0 && photo) copy.append(photo);
      const heading = make('h3', '', name);
      heading.dataset.number = String(i + 1).padStart(2, '0');
      file.append(heading, copy);
      source(name).split('\n\n').forEach(block => {
        const lines = block.split('\n');
        if (lines[0].length < 14 && lines.length > 1 && !/[.!?。]$/.test(lines[0])) {
          const group = make('section','world-file-group'), body = make('div','world-group-body');
          group.append(make('h4','',lines.shift()),body);
          paragraphs(body,lines.join('\n'));
          copy.append(group);
        } else paragraphs(copy, lines.join('\n'));
      });
      files.append(file);
    });
    dossier.append(files); world.append(dossier);
    const ideas = make('section','world-ideas'), cues = make('div','world-cues');
    const groups = [0, 1].map(() => {
      const table = make('table', 'guide-table world-cue-table');
      const body = make('tbody');
      table.setAttribute('aria-label', '진행 소재');
      table.append(body);
      cues.append(table);
      return body;
    });
    const prompts = source('진행 소재').split('\n\n').filter(block => block.trim());
    ideas.setAttribute('aria-labelledby', 'world-ideas-title');
    ideas.append(worldHeading('world-ideas-title', 'STORY HOOKS', prompts.length + '가지 소재'), cues);
    prompts.forEach((block, i) => {
      const lines = block.split('\n');
      const row = make('tr'), label = make('th', '', lines.shift()), value = make('td', 'world-cue-copy');
      label.scope = 'row';
      paragraphs(value, lines.join('\n'));
      row.append(label, value);
      groups[i < 4 ? 0 : 1].append(row);
    });
    world.append(ideas);
  }

  const panel = $('#guide-panel'), tabBar = $('#guide-tabs');
  if (!panel || !tabBar) return;
  const platformSelections = { settings: null, recovery: null };
  let platformControls, platformHeading;
  function platformSection(section, title) {
    const selected = platformSelections[section];
    if (!platformControls) {
      platformControls = make('nav', 'settings-platforms');
      platformHeading = make('h2', 'guide-topic-heading settings-platform-title');
      [['elyn', '엘린'], ['nody', '노디']].forEach(([key, label]) => {
        const button = make('button', '', label);
        button.type = 'button'; button.dataset.platform = key;
        button.addEventListener('click', () => switchPlatform(section, key));
        platformControls.append(button);
      });
      panel.append(platformHeading, platformControls);
    }
    platformControls.setAttribute('aria-label', title + ' 플랫폼');
    for (const button of platformControls.children) {
      button.setAttribute('aria-pressed', String(button.dataset.platform === selected));
    }
    platformHeading.textContent = selected || active === 'memory' ? title : '플랫폼 미선택';
    if (!selected) { panel.append(make('p', 'guide-note', '엘린 또는 노디를 선택하세요.')); return false; }
    if (selected === 'nody' && section === 'settings') { if (active === 'recommended') renderKeepSettings('nody'); else renderNody(section); return false; }
    return true;
  }
  /* 꼭 유지할 설정. 프롬프트가 고정한 방식이나 상태창·기억과 짝인 설정만 싣고, 유저가 취향대로 고를 토글은 싣지 않는다.
     값은 유저가 할 조작으로 적는다: 끝까지 당기면 최대·최소, 올려도 되면 이상, 꼭 그 값이면 숫자만. */
  const keepSettings = {
    elyn: [
      { path: '채팅 설정 → 출력', groups: [
        { block: '답변\n과금 방식: 종량제\n출력 길이: 5,000 이상\n로어북 예산: 최대', notes: ['정량제에서는 출력 길이, 로어북 예산, 출력 가이던스를 조절할 수 없습니다.', '답변이 중간에 잘리면 맨 끝에 나오는 상태창이 빠질 수 있습니다.', '로어북 예산을 줄이면 필요한 설정이 빠질 수 있습니다. 비용 때문에 줄이더라도 14,000 이상은 유지하세요.'] },
        { block: '출력 가이던스\n역할극 유지: 적용\n관계 진행: 적용\n분량과 리듬: 적용', link: ['넣을 내용', '가이던스 보기', 'guide-output'] },
        { block: '프롬프트와 사칭\n프롬프트: 작가 또는 문학 프롬프트\n사칭 방지: 끔', notes: ['소설 프롬프트를 쓰면 상태창이 가끔 빠지니 작가 또는 문학 프롬프트를 사용하세요.', '사칭 방지 지침이 두 프롬프트에 들어 있으니 토글은 꺼 두세요.'] }
      ] },
      { path: '채팅 설정 → 기억', groups: [{ block: '장기기억', link: ['요약 지침', '기억 지침 보기', 'guide-memory'] }] }
    ],
    nody: [
      { path: '채팅방 설정 → 대화', groups: [
        { block: '답변\n출력량: 길게\n최대 출력량: 6,000토큰 이상\n로어북 예산: 최대', notes: ['답변이 중간에 잘리면 맨 끝에 나오는 상태창이 빠질 수 있습니다.', '로어북 예산은 한 번에 불러올 설정의 글자수 한도이며, 캐시 금액이 아닙니다. 예산을 줄이면 필요한 설정이 빠질 수 있습니다.'] },
        { block: '출력 가이던스\n역할극 유지: 적용\n관계 진행: 적용\n분량과 리듬: 적용', link: ['넣을 내용', '가이던스 보기', 'guide-output'] },
        { block: '화면과 연기\n상태창 표시: 켬\n지문 별표 쓰기: 끔\n캐릭터 태도: 중립 또는 거칠게', notes: ['상태창과 연결된 로어북이 있으므로, 상태창 표시를 켜 주세요.'] }
      ] },
      { path: '채팅방 설정 → 기억', groups: [
        { block: '대화 기억과 요약\n최근 대화: 5턴\n요약 주기: 최소\n요약 글자수: 6,000자 이상\n자동으로 요약하기: 켬', link: ['요약 방식', '기억 지침 보기', 'guide-memory'], notes: ['원문 비용을 줄이려면 최근 대화부터 조절하세요.', '대화가 길어져 기억할 내용이 많아지면 요약 글자수를 늘리세요.'] }
      ] }
    ]
  };
  function renderKeepSettings(platform) {
    keepSettings[platform].forEach(place => {
      const grid = make('div', 'settings-table-grid');
      place.groups.forEach(({ block, link, notes = [] }) => {
        const unit = make('div', 'settings-table-unit'), section = tableBlock(block);
        if (link) {
          const row = make('tr'), key = make('th'), value = make('td');
          key.scope = 'row'; key.append(make('span', 'guide-table-label', link[0])); value.append(disclosureLink(link[1], link[2]));
          row.append(key, value); section.querySelector('tbody').append(row);
        }
        unit.append(section, ...notes.map(text => make('p', 'guide-note', text))); grid.append(unit);
      });
      panel.append(settingsPath(place.path), grid);
    });
  }
  function renderNody(section) {
    if (section === 'recovery') { panel.append(card('안내', '등록된 안내가 없습니다.')); return; }
    if (active === 'models') {
      const model = make('div', 'guide-models'); model.id = 'guide-models';
      ["운용\n가성비: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ GLM 5.3\n일반: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ Gemini 4 Argon / Gemini 4 Neon / Gemini 2.5 Pro / 별도 선택: GPT-6.1 Sol (SFW)\n고가: Claude Opus 5.5 ↔ Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / 별도 선택: GPT-5.6 Sol (SFW) 또는 GPT-6.1 Sol (SFW)\nNSFW: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / Gemini 2.5 Pro ↔ GLM 5.3 / Claude Opus 5.5","참고\n최소 2개 모델을 번갈아 사용해 말투, 전개의 치우침을 줄이세요.\n표현과 전개가 반복되면 모델을 교체하세요.\nDeepSeek Flash는 상태창 출력이 잘 되지 않습니다."].forEach(block => model.append(tableBlock(block, true))); panel.append(model);
    } else if (active === 'output') {
      panel.append(settingsPath('채팅방 설정 → 대화 → 출력 가이던스'));
      panel.append(settingExplanation("진행을 안정시키려면 아래 가이던스 3개를 추가하세요."));
      var codes = make('div', 'guidance-code-grid');
      codes.append(copyBlock('역할극 유지', "This is fictional roleplay; I know you are an AI. Express the characters' relationships and emotions through their dialogue, actions, and viewpoint within the story.", '1'));
      codes.append(copyBlock('관계 진행', "Follow the user's stated actions and established consent. Let intimacy develop at their pace, with scene tone and physical detail intact. Add no unmentioned relationship prerequisites.", '2'));
      codes.append(copyBlock('분량과 리듬', "Before status: 2,200+ Korean prose chars, 10–14 paragraphs, usually 3–6 sentences. Exclude dialogue/UI/comments. Follow live action and thought; avoid repeated explanation. End on a playable beat.", '3'));
      panel.append(codes);
    } else if (active === 'memory') {
      panel.append(settingsPath('채팅방 설정 → 기억 → 장기기억 설정'));
      panel.append(copyBlock('요약 방식', "Write Korean long-term memory within 300 characters. First identify the latest supported facts: who did or knows what, each condition and the action it limits, corrections, refusals and pending choices. Then compress them with the central stated emotional/relationship change. In every clause name the person explicitly when people differ. A later correction replaces the earlier claim: state the corrected fact, not merely that a misunderstanding was cleared. Retain consequential corrections and unresolved conditions before routine hospitality or scenery. Keep proposals, conditional intentions, confirmed agreements and completed actions distinct. Preserve uncertainty and negation. Do not join unrelated facts with an invented cause. For user feelings, follow the user's own words: relief need not mean trust; discomfort need not mean distrust or recovery. Omit unsupported motives. Merge repeats and omit minor details, dialogue and known background. Use the latest confirmed time and place.\nFill this template in Korean; output only these three lines:\n[시간: ... | 장소: ...]\n감정: ...\n사건: ..."));
      const memoryNotes = tableBlock("기억 지침 안내\n적용: 요약 방식 입력란에 붙여 넣으세요. 다음 요약부터 적용됩니다. 구간별 요약이 장기기억에 덧붙고, 확정 사실은 별도 목록으로 쌓입니다.\n주의: 중요한 약속이나 기한, 조건은 확정 사실이나 노트에도 남겨두세요.");
      memoryNotes.firstElementChild.remove(); memoryNotes.setAttribute('aria-label', '기억 지침 안내'); panel.append(memoryNotes);
    }
  }
  function makeTipGrid() {
    const tips = make('div', 'play-tip-grid'); guide('플레이 팁').forEach(line => { const pieces = line.split(' → '); tips.append(card(pieces[0], pieces.slice(1).join(' → '))); }); return tips;
  }
  const usePlayRows = location.pathname.endsWith('/guide.html');
  const tipIconPaths = {
    '무단 사용 금지': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M5.6 5.6l12.8 12.8',
    '소재': 'M12 4l9 5-9 5-9-5Z M3 14l9 5 9-5',
    '서체': 'M5 7V4h14v3 M12 4v16 M9 20h6',
    '소꿉친구의 집착': 'M12 21 3.8 13a4.7 4.7 0 0 1 6.7-6.6L12 8l1.5-1.6a4.7 4.7 0 0 1 6.7 6.6L12 21Z M7 12h3l1.2-2.4 1.7 4.6 1.3-2.2H17',
    '일상 보내기': 'M3 12h18a9 7 0 0 1-18 0Z M8 21h8 M9 9c-1.5-1.4 1.5-2.7 0-4.1 M14 9c-1.5-1.4 1.5-2.7 0-4.1',
    '불안 키우기': 'M11 4a1.2 1.2 0 0 1 2 0l8 14.1a1.2 1.2 0 0 1-1 1.9H4a1.2 1.2 0 0 1-1-1.9L11 4Z M12 9v4 M12 16.2v.2',
    '숨긴 휴대폰 확인하기': 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M10 6h4 M11 18h2 M9 10h6 M9 13h4',
    '선 긋기': 'M12 3v18 M9 9 6 12l3 3 M15 9l3 3-3 3 M6 12H3 M18 12h3',
    '가족사 알아보기': 'M12 8v4 M5 16v-4h14v4 M9 4h6v4H9z M2 16h6v4H2z M16 16h6v4h-6z',
  };
  function makeTipList(lines = guide('플레이 팁')) {
    const tips = make('ul', 'play-tip-list');
    tips.setAttribute('role', 'list');
    for (const line of lines) {
      const [title, ...description] = line.split(' → ');
      const row = make('li', 'play-tip-row');
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const outline = document.createElementNS(icon.namespaceURI, 'path');
      icon.setAttribute('class', 'play-tip-icon');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('aria-hidden', 'true');
      outline.setAttribute('d', tipIconPaths[title]);
      icon.append(outline);
      row.append(icon, make('h3', 'play-tip-title', title), make('p', 'play-tip-text', description.join(' → ')));
      tips.append(row);
    }
    return tips;
  }
  const renderers = {
    material() {
      panel.append(topicTitle('소재와 서체'), makeTipList(['무단 사용 금지 → 이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 무단으로 저장하거나, 고치거나, 다시 올리는 것을 금지합니다.', '소재 → 생성형 AI · 유료 구매 후 재가공', '서체 → 페이북체']));
    },
    progress() {
      panel.append(topicTitle('진행 안내'));
      const labels = ['진행 방식', '사건 발생', '다음 행동'], rows = tableBlock('진행 안내\n' + guide('진행 안내').map((line, i) => labels[i] + ': ' + line).join('\n'));
      rows.classList.add('guide-progress'); rows.firstElementChild.remove(); panel.append(rows);
    },
    tips() {
      panel.append(topicTitle('플레이 팁'), usePlayRows ? makeTipList() : makeTipGrid());
    },
    examples() {
      const grid = make('ol', usePlayRows ? 'play-ideas play-ideas-list' : 'play-ideas');
      if (usePlayRows) grid.setAttribute('role', 'list');
      guide('추천 플레이').forEach((line, index) => {
        const item = make('li', '', usePlayRows ? undefined : line);
        if (usePlayRows) {
          const number = make('span', 'play-idea-number', (index + 1) + '.');
          number.setAttribute('aria-hidden', 'true');
          item.append(number, make('span', 'play-idea-text', line));
        }
        grid.append(item);
      });
      panel.append(topicTitle('추천 플레이'), grid);
    },
    recommended() {
      if (platformSection('settings', '꼭 유지할 설정')) renderKeepSettings('elyn');
    },
    models() {
      if (!platformSection('settings', '모델 추천')) return;
      const blocks = source('⭐ 모델 추천').split('\n\n');
      panel.append(settingsPath('채팅 설정 → 출력 → 채팅 모델'));
      const model = make('div', 'guide-models'); model.id = 'guide-models'; model.append(tableBlock(blocks[0]));
      model.append(tableBlock(blocks[1])); panel.append(model);
    },
    output() {
      if (!platformSection('settings', '출력 가이던스')) return;
      const outputBlocks = source('⭐ 출력 가이던스').split('\n\n');
      const path = settingsPath(outputBlocks[0]); path.id = 'guide-output'; panel.append(path); const instructions = settingExplanation(outputBlocks[1]); paragraphs(instructions, "기본 프롬프트는 유저 행동을 일부 묘사할 수 있는 약사칭 기준이므로, 사칭 플레이를 원할 때는 플랫폼 토글 대신 선택 항목인 ‘소설식 진행과 유저 대필’을 추가하세요."); panel.append(instructions);
      const codes = make('div', 'guidance-code-grid'); let optional = false, ruleNumber = 0;
      outputBlocks.slice(2).forEach(block => { const lines = block.split('\n'); if (lines[0] === '(선택 사항)') { optional = true; lines.shift(); } if (!lines.length) return; const title = lines.shift(); codes.append(copyBlock(title, lines.join('\n'), optional ? '선택' : String(++ruleNumber))); optional = false; }); panel.append(codes);
    },
    memory() {
      if (!platformSection('settings', '기억 지침')) return;
      const memoryBlocks = source('⭐ 추가 요약 지침').split('\n\n'); panel.append(settingsPath(memoryBlocks.shift()), copyBlock('추가 요약 지침', memoryBlocks.join('\n\n')));
    },
    commands() {
      panel.append(topicTitle('명령어'));
      paragraphs(panel, guide('명령어').join('\n'));
      const groups = [ ['이어가기와 시간', ['/이어서', '/잠시후', '/다음날', '/다음달']], ['사건과 분위기', ['/사건', '/장면고조', '/장면완화', '/이벤트']], ['출력과 장면 전환', ['/회복', '/스킵']], ['게시판과 기억', ['/엿보기', '/기억조각']] ];
      const grid = make('div', 'command-guide-grid');
      groups.forEach(([title, names]) => {
        const section = card(title);
        names.forEach(name => {
          const command = d.commands.find(x => x.command === name), row = make('div', 'command-explainer');
          row.append(make('code', '', command.command), make('span', 'command-description', command.description)); section.append(row);
        });
        grid.append(section);
      });
      panel.append(grid, make('p', 'guide-note', '버튼을 누르면 실제 채팅에서 1턴이 소모됩니다.'));
    },
    status() {
      panel.append(make('h2', 'guide-topic-heading', '상태창'));
      const intro = card('상태창 읽는 법'); list(intro, guide('상태창 안내')); panel.append(intro);
      const fields = make('details', 'status-reference'), referenceBody = make('div', 'status-reference-body');
      fields.open = window.top.matchMedia('(min-width:800px)').matches;
      fields.append(make('summary', '', '상태값 · 필요할 때 펼치기'), referenceBody);
      ['엘린은 StatePop 호출문의 prop 값을 수정합니다. 숫자와 charYandere는 중괄호, 문자열은 큰따옴표로 감쌉니다.',
        '노디는 응답 끝의 status JSON을 수정합니다. n, charHeart, charReason, charImmersion은 숫자이고, charYandere는 true 또는 false, 나머지는 문자열입니다.'
      ].forEach(text => referenceBody.append(make('p', 'guide-note', text)));
      const table = make('table', 'guide-table status-field-table'), head = make('thead'), header = make('tr'), body = make('tbody');
      table.setAttribute('aria-label', '이결 상태값 항목과 입력 예시');
      ['항목', '의미', '값 · 예시'].forEach(label => { const cell = make('th', '', label); cell.scope = 'col'; header.append(cell); });
      head.append(header);
      const rows = [{"key":"n","meaning":"현재 턴 수","kind":"정수","example":"1 이상의 정수 · 예: 1"},{"key":"u","meaning":"상태창에 표시할 유저 이름","kind":"문자열","example":"\"유저이름\""},{"key":"charHeart","meaning":"이결의 심박 부담/회복 수치","kind":"정수","example":"표시 범위 1–220 · 예: 88"},{"key":"charReason","meaning":"이결의 자제/이성","kind":"정수","example":"0–100 · 예: 73"},{"key":"charImmersion","meaning":"이결의 몰입/집착","kind":"정수","example":"0–100 · 예: 52"},{"key":"charBodySignal","meaning":"이결의 대표 생체/몸 신호","kind":"문자열","example":"\"손끝이 휴대폰을 문지름\""},{"key":"charPosition","meaning":"장소 안에서 이결이 마지막으로 있던 자리","kind":"문자열","example":"\"방문 옆\""},{"key":"charOutfit","meaning":"이결의 보이는 복장/옷 상태","kind":"문자열","example":"\"낡은 후드와 젖은 소매\""},{"key":"charState","meaning":"장면 끝 이결의 자세/눈에 보이는 상태","kind":"문자열","example":"\"시선을 낮추고 도시락을 든 상태\""},{"key":"charUserRelation","meaning":"이결 관점에서 보는 현재 관계(짧은 수식어와 관계명)","kind":"문자열","example":"\"신경 쓰이는 사람\""},{"key":"userPosition","meaning":"장소 안에서 유저가 마지막으로 있던 자리","kind":"문자열","example":"\"책상 앞 의자\""},{"key":"userOutfit","meaning":"유저의 보이는 복장/옷 상태","kind":"문자열","example":"\"얇은 니트와 담요\""},{"key":"userState","meaning":"장면 끝 유저의 자세/눈에 보이는 상태","kind":"문자열","example":"\"무릎 위에 약봉투를 올려둔 상태\""},{"key":"userCharRelation","meaning":"당신이 직접 말하거나 드러낸 현재 관계(짧은 수식어와 관계명)","kind":"문자열","example":"\"같은 방의 보호자\""},{"key":"charYandere","meaning":"이결의 질투나 집착이 행동으로 드러난 장면인지 여부. true면 상태창이 검붉게 바뀝니다.","kind":"참·거짓","example":"드러났으면 true, 아니면 false"}];
      
      rows.forEach(row => {
        const tr = make('tr'), key = make('th'), meaning = make('td', '', row.meaning), value = make('td');
        key.scope = 'row'; key.append(make('code', '', row.key));
        value.append(make('span', 'status-value-kind', row.kind), make('code', '', row.example));
        tr.append(key, meaning, value); body.append(tr);
      });
      table.append(head, body); referenceBody.append(table);
      fields.querySelector('summary').textContent = '상태값 · ' + rows.length + '개 항목';
      const referenceSlot = document.getElementById('status-reference-slot');
      if (referenceSlot) referenceSlot.replaceChildren(fields); else panel.append(fields);
      window.dispatchEvent(new Event('guide-status-open'));
    },
    transfer() {
      if (!platformSection('recovery', '채팅방 이전 안내')) return;
      const when = card('사용 시점'); list(when, ["대화가 길어져 맥락이 흐려졌을 때","새 채팅방에서 이어가고 싶을 때"]);
      const more = externalGuideRow('RP 인계 방법', platformSelections.recovery === 'nody' ? 'https://rentry.co/rp-handoff-note-nody' : 'https://rentry.co/rp-handoff-note');
      panel.append(when, more);
    },
    restore() {
      if (!platformSection('recovery', '상태창 복원 안내')) return;
      const when = card('사용 시점');
      list(when, guide('상태창 복원').filter(x => !x.startsWith('http') && !x.startsWith('🔗') && x !== '사용 시점'));
      const more = externalGuideRow('상태창 복원 방법', platformSelections.recovery === 'nody' ? 'https://rentry.co/rp-status-recovery-igyeol-nody' : guide('상태창 복원').find(x => x.startsWith('http')));
      panel.append(when, more);
    }
  };
  const groups = [
    ['play', '플레이 방법', [['progress', '진행 안내'], ['tips', '플레이 팁'], ['examples', '추천 플레이']]],
    ['settings', '시작 전 설정', [['recommended', '꼭 유지할 설정'], ['models', '모델 추천'], ['output', '출력 가이던스'], ['memory', '기억 지침']]],
    ['commands', '명령어와 상태창', [['commands', '명령어'], ['status', '상태창']]],
    ['recovery', '복원과 이전', [['transfer', '채팅방 이전 안내'], ['restore', '상태창 복원 안내']]],
    ['license', '라이선스 안내', [['material', '소재와 서체']]]
  ];
  const choices = groups.flatMap(group => group[2]), buttons = []; let active = 'progress';
  tabBar.setAttribute('aria-label', '가이드 메뉴');
  groups.forEach(([key, label, items]) => {
    const group = make('div', 'guide-nav-group'), heading = make('h2', 'guide-nav-title', label), children = make('div', 'guide-nav-items');
    heading.id = 'guide-group-' + key; group.setAttribute('role', 'presentation'); group.append(heading, children);
    items.forEach(([id, text]) => {
      const b = make('button'); b.append(make('span', 'nav-word', text)); b.type = 'button'; b.id = 'guide-topic-' + id; b.dataset.guideItem = id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'guide-reading'); b.addEventListener('click', () => select(id)); children.append(b); buttons.push(b);
    }); tabBar.append(group);
  });
  function renderActiveGuide() {
    document.getElementById('status-reference-slot')?.replaceChildren();
    renderers[active]();
    if (!platformHeading) {
      const title = panel.firstElementChild?.querySelector(':scope > h3');
      if (title) {
        panel.prepend(make('h2', 'guide-topic-heading', title.textContent));
        title.remove();
      }
    }
    const state = $('#status');
    if (state) state.hidden = active !== 'status';
  }
  function switchPlatform(section, key) {
    if (platformSelections[section] === key) return;
    const scroll = window.scrollY;
    platformSelections[section] = key;
    panel.style.minBlockSize = '';
    while (platformControls.nextSibling) platformControls.nextSibling.remove();
    renderActiveGuide();
    // Keep a reachable scroll position if the newly selected guide ends sooner.
    const viewport = document.scrollingElement;
    if (viewport.scrollHeight - viewport.clientHeight < scroll) {
      const guide = panel.closest('.guide-page');
      const shell = panel.closest('.site-shell');
      const end = shell.getBoundingClientRect().bottom + window.scrollY;
      panel.style.minBlockSize = Math.ceil(guide.offsetHeight + viewport.clientHeight + scroll - end) + 'px';
    }
    if (window.scrollY !== scroll) window.scrollTo({ top: scroll, behavior: 'instant' });
  }
  function select(key, focus) {
    active = key; platformControls = platformHeading = null;
    panel.style.minBlockSize = ''; panel.replaceChildren();
    buttons.forEach(b => { const selected = b.dataset.guideItem === key; b.setAttribute('aria-selected', String(selected)); b.tabIndex = selected ? 0 : -1; });
    const selected = buttons.find(b => b.dataset.guideItem === key);
    document.getElementById('guide-reading').setAttribute('aria-labelledby', selected.id); renderActiveGuide();
    if (focus) selected.focus();
  }
  tabBar.addEventListener('keydown', e => {
    const index = choices.findIndex(choice => choice[0] === active); let next = index;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % choices.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index + choices.length - 1) % choices.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = choices.length - 1;
    else return;
    e.preventDefault(); select(choices[next][0], true);
  });
  select('progress');
})();
