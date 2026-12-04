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
    const [topic, detail] = title.split(' · ');
    if (detail && title === topic + ' · ' + detail) {
      heading.replaceChildren(make('span', 'copy-card-title-phrase', topic + ' ·'), ' ', make('span', 'copy-card-title-phrase', detail));
    }
    if (badge === '선택') node.classList.add('is-optional');
    const name = make('div', 'copy-card-name'); name.append(heading);
    if (badge) header.append(make('span', 'copy-card-badge' + (badge === '선택' ? ' is-optional' : ''), badge));
    header.append(name);
    const pre = make('pre', 'copy-content', content), button = make('button', 'copy-button', '내용 복사');
    button.type = 'button'; button.setAttribute('aria-label', title + ' 내용 복사');
    button.addEventListener('click', async () => { try { await navigator.clipboard.writeText(content); button.textContent = '복사됨'; } catch { const range = document.createRange(); range.selectNodeContents(pre); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); button.textContent = '선택됨 · Ctrl+C'; } });
    header.append(button); node.append(header, make('span', 'copy-field-label copy-content-label', '내용'), pre); return node;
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
    const arrow = make('span', 'guide-external-arrow', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(make('span', 'guide-external-title', title), arrow);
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
      else if (line.includes('하단 [ ⭐ 모델 추천 ]을 참고하세요.')) {
        item.classList.add('guide-bookmark-note');
        item.append(document.createTextNode(line.replace('권장 예산 · 모델 조합:', '권장 예산:').replace('하단 [ ⭐ 모델 추천 ]을 참고하세요.', '')), disclosureLink('추천 설정값', 'guide-recommended'));
      }
      else labeledText(item, line);
      if (note && ul.lastElementChild) ul.lastElementChild.append(item); else ul.append(item);
    });
    host.append(ul);
  }
  function rowsFromBlock(block) {
    block=block.replaceAll('엘린 FREE','FREE');
    const lines = block.split('\n').slice(1), rows = [];
    lines.forEach(line => { if (!line.trim()) return; if (line.startsWith('↳')) { if (rows.length) rows[rows.length - 1].notes.push(line.slice(1).trim()); return; } const at = line.indexOf(':'); rows.push({ label: at >= 0 ? line.slice(0, at) : '', value: at >= 0 ? line.slice(at + 1).trim() : line, notes: [] }); });
    return rows;
  }
  function recommendedModelText(tag, className, text, includeFlash37 = false) {
    const node = make(tag, className), pattern = includeFlash37 ? /(?:Gemini )?3\.7 Flash|(?:Gemini )?3\.8 Flash|(?:Gemini )?4 (?:Argon|Carbon|Hydrogen)|(?:Claude )?Opus(?: \d+(?:\.\d+)*)?|GPT[ -]5\.6 Sol/g : /(?:Gemini )?3\.8 Flash|(?:Gemini )?4 (?:Argon|Carbon|Hydrogen)|(?:Claude )?Opus(?: \d+(?:\.\d+)*)?|GPT[ -]5\.6 Sol/g;
    let end = 0;
    for (const match of text.matchAll(pattern)) {
      node.append(document.createTextNode(text.slice(end, match.index)));
      node.append(make('mark', 'model-recommended', match[0]));
      end = match.index + match[0].length;
    }
    node.append(document.createTextNode(text.slice(end)));
    return node;
  }

  function modelSettingText(text) {
    const shortChoice = /^(낮음|중간|보통|높음) *\/ *(낮음|중간|보통|높음)$/;
    if (shortChoice.test(text)) return text.replace(shortChoice, '$1/$2');
    return text.replaceAll(' / ', ' · ');
  }

  function settingExplanation(text) {
    const explanation = make('div', 'guide-instructions');
    paragraphs(explanation, text);
    return explanation;
  }

  function modelValue(value, displayText) {
    const separateAt = value.indexOf('별도 선택:');
    if (separateAt >= 0) {
      const group = make('div', 'model-value'), regular = value.slice(0, separateAt).replace(/\s*\/\s*$/, '').trim();
      if (regular) group.append(modelValue(regular, displayText));
      group.append(recommendedModelText('div', 'model-separate-choice', displayText(value.slice(separateAt).trim())));
      return group;
    }
    if (!value.includes('↔')) return recommendedModelText('div', '', displayText(value));
    const flow = make('div', 'model-flow');
    value.split('↔').forEach((part, i) => { if (i) flow.append(make('span', 'model-flow-arrow', ' ↔ ')); flow.append(recommendedModelText('span', 'model-flow-chip', displayText(part.trim()))); });
    return flow;
  }
  function tableBlock(block) {
    const title = block.split('\n')[0], section = make('section', 'guide-model-section'), table = make('table', 'guide-table'), body = make('tbody'), notes = [];
    const displayText = /^(?:운용|모델별 특징(?: · 개별 추론)?|모델별 추론값|추론 조절|설정 참고)$/.test(title) ? modelSettingText : text => text;
    if (title === '참고') section.classList.add('guide-model-reference');
    if(title==='운용')section.classList.add('guide-model-operation');
    if(title==='모델별 특징'||title==='모델별 특징 · 개별 추론')section.classList.add('guide-model-features');
    if (['모델별 추론값', '추론 조절'].includes(title)) section.classList.add('guide-reasoning-pairs');
    section.append(make('h3', '', title));
    rowsFromBlock(block).forEach(row => {
      if (title === '참고' && !row.label) { notes.push(row.value, ...row.notes); return; }
      const tr = make('tr'), th = recommendedModelText('th', '', displayText(row.label), true), td = make('td');
      th.scope = 'row';
      const labelGroups={'자동으로 요약하기':['자동으로','요약하기'],'원문 줄바꿈 그대로':['원문 줄바꿈','그대로'],'내 캐릭터 대신하기':['내 캐릭터','대신하기'],'적극적인 사칭 플레이':['적극적인','사칭 플레이']};
      if(labelGroups[row.label]){th.replaceChildren();labelGroups[row.label].forEach((part,index)=>{if(index)th.append(document.createTextNode(' '));th.append(make('span','guide-label-part',part));});}
      const label = make('span', 'guide-table-label');
      label.append(...th.childNodes); th.append(label);
      if(section.classList.contains('guide-model-features')&&/^(?:Claude )?Opus$/.test(row.label)){
        [row.value,...row.notes].forEach(text=>{const match=text.match(/^((?:Claude )?Opus \d+(?:\.\d+)*):\s*(.*)$/);const line=make('div','model-opus-version');if(match){line.append(/^(?:Claude )?Opus (?:5|5\.5)$/.test(match[1])?recommendedModelText('span','model-opus-label',match[1]):make('span','model-opus-label',match[1]),document.createTextNode(': '+match[2]));}else line.textContent=text;td.append(line);});
      }else{td.append(section.classList.contains('guide-model-features') ? make('div', '', displayText(row.value)) : modelValue(row.value, displayText));if(title==='추론 조절')notes.push(...row.notes);else row.notes.forEach(n=>td.append(make('small','',n)));}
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
      notes.forEach(text => notice.append(make('p', '', displayText(text)))); section.append(notice);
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
  const platformSelections = { settings: null, recovery: null, status: null };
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
    if (selected === 'nody' && section === 'settings') { renderNody(section); return false; }
    return true;
  }
  function renderNody(section) {
    const appendTableLink=(section,label,link)=>{const row=document.createElement('tr'),key=document.createElement('th'),value=document.createElement('td');key.scope='row';key.textContent=label;value.append(link);row.append(key,value);section.querySelector('tbody').append(row);};

    if (section === 'recovery') { panel.append(card('안내', '등록된 안내가 없습니다.')); return; }
    if (active === 'budget') {
      settingsList(panel, ["로어북은 키워드가 나올 때만 꺼내 쓰는 설정입니다.","로어북 예산은 한 번의 답변에 가져올 수 있는 로어북 내용의 글자 수 한도이며, 캐시 금액이 아닙니다.","내용이 예산 한도로 잘리지 않도록 최대로 설정하는 것을 권장합니다. 예산을 늘리면 더 많은 설정을 담는 대신 매 턴 캐시 사용량도 늘 수 있습니다.","권장 예산: 하단 [ ⭐ 모델 추천 ]을 참고하세요."]);
    } else if (active === 'recommended') {
      panel.append(settingsPath('채팅방 설정 → 대화'));
      panel.append(tableBlock("답변\n출력량: 길게\n최대 출력량: 6,000토큰\n추론 조절: 최대 권장\n로어북 예산: 50,000자\n출력 속도: 즉시"));
      panel.append(make('p', 'guide-note', '응답 속도와 캐시 사용량이 부담되면 꼼꼼히로 낮춰 사용하세요.'));
      panel.append(tableBlock("추천 답변 문체\n지문 표기: 안 씀\n인칭: 3인칭\n시제: 과거"));
      panel.append(tableBlock("문체\n지문 별표 쓰기: 끔"));
      const guidance = tableBlock('출력 가이던스\n역할극 유지: 적용\n관계 진행: 적용\n분량 · 리듬: 선택 적용'); appendTableLink(guidance,'입력 위치',disclosureLink('가이던스 내용과 입력 위치', 'guide-output')); panel.append(guidance);
      panel.append(tableBlock("AI 연기 방식\n이야기 전개: 차분하게 또는 적극적으로\n캐릭터 태도: 중립 또는 거칠게"));
      const statusDisplay = tableBlock("기타\n상태창 표시: 켬");
      const statusValue = statusDisplay.querySelector("td"); statusValue.replaceChildren(make("strong", "", "켬"));
      panel.append(statusDisplay, make("p", "guide-note", "상태창과 연결된 로어북이 있으므로, 상태창 표시를 켜 주세요."));
      panel.append(settingsPath('채팅방 설정 → 기억'));
      panel.append(tableBlock("대화 기억 범위\n최근 대화: 5턴"));
      const memorySettings=tableBlock("장기기억 설정\n요약 주기: 5턴\n요약 글자수: 6,000자\n자동으로 요약하기: 켬"); panel.append(memorySettings);
      appendTableLink(memorySettings,'요약 방식',disclosureLink('기억 지침 내용과 입력 위치', 'guide-memory'));
      panel.append(make('p', 'guide-note', '1턴은 내 말과 캐릭터 답변 한 쌍입니다. 최근 대화는 원문으로 기억할 범위이고, 요약 주기는 장기기억을 갱신할 간격입니다. 원문 비용을 줄이려면 최근 대화부터 조절하세요.'));
      panel.append(make('p', 'guide-note', '요약 주기가 짧을수록 장기기억을 더 자주 갱신합니다. 요약 글자수는 6,000자로 시작하세요. 대화가 길어져 기억할 내용이 많아지면 요약 글자수를 늘리세요.'));
    } else if (active === 'models') {
      const model = make('div', 'guide-models'); model.id = 'guide-models';
      ["운용\n가성비: Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ GLM 5.3\n일반: Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ Gemini 4 Argon / Gemini 2.5 Pro / Gemini 3.1 Pro / 별도 선택: GPT-6.1 Sol (SFW)\n고가: Claude Opus 5.5 ↔ Gemini 4 Argon / Gemini 4 Carbon / 별도 선택: GPT-5.6 Sol (SFW) · GPT-6.1 Sol (SFW)\nNSFW: Gemini 3.8 Flash / Gemini 4 Argon / Gemini 4 Carbon / Gemini 2.5 Pro / Gemini 3.1 Pro ↔ GLM 5.3 / Claude Opus 5.5","모델별 특징\nGemini 3.8 Flash: 대사가 자연스럽고 진행이 능동적입니다. 다소 부정적으로 전개하는 경향이 있습니다.\nGemini 3 Flash: 비용이 낮은 선택지입니다. 3.8 Flash의 전개가 한쪽으로 치우칠 때 사용하세요.\nGLM 5.3: Opus와 비슷한 감정선을 더 가볍게 이어 갑니다.\nDeepSeek Flash: 저렴한 축이라 긴 대화의 비용 부담이 적습니다. 상태창 출력이 잘 되지 않습니다.\nKimi 3: 차분하고 정돈된 문장을 씁니다. 답변이 길고 느린 편이라 실제 비용이 커질 수 있습니다.\nGemini 2.5 Pro: 캐릭터 해석은 안정적이며 소유욕 · 집착이 강해질 수 있습니다.\nGemini 3.1 Pro: NSFW로 빠르게 기울고 상황을 야릇하게 몰아가는 경향이 있습니다.\nGemini 4 Argon: 생생한 인물별 상호작용과 풍부한 동작 · 감각 묘사에 강합니다.\nGemini 4 Carbon: 누가 무엇을 보고 들었는지 짚어, 다음 행동을 자연스럽게 이어 갑니다.\nGemini 4 Hydrogen: 가벼운 농담과 다정한 대사를 짧은 호흡으로 주고받습니다.\nClaude Opus: Claude Opus 4.6: 순애 · 감정선 복원에 강합니다.\n↳ Claude Opus 4.7: 지침을 충실히 따르며, 4.6보다 적극적으로 전개하는 편입니다.\n↳ Claude Opus 4.8: 정돈된 문장과 자연스러운 장면 확장에 강합니다.\n↳ Claude Opus 5: 캐릭터성과 관계를 유지하며 능동적으로 진행합니다.\n↳ Claude Opus 5.5: 능동적인 진행과 4.6에 가까운 감정선이 장점입니다.\nGPT-5.6 Sol (SFW): 밀도 있는 서술과 능동적인 진행이 특징입니다. 여러 인물의 대화 · 복잡한 관계에 강합니다.\nGPT-6.1 Sol (SFW): 능동적인 진행과 여러 인물의 티키타카 · 관계 전개에 강합니다.","참고\n최소 2개 모델을 번갈아 사용해 말투, 전개의 치우침을 줄이세요.\n표현과 전개가 반복되면 모델을 교체하세요."].forEach(block => model.append(tableBlock(block))); panel.append(model);
    } else if (active === 'output') {
      panel.append(settingsPath('채팅방 설정 → 대화 → 출력 가이던스'));
      panel.append(settingExplanation("진행을 안정시키려면 아래 기본 가이던스 2개를 추가하세요. 분량과 리듬도 조절하려면 선택 가이던스를 함께 추가하세요.\n분량 · 리듬은 더 긴 답변과 일정한 문단 구성을 원할 때만 추가하는 선택 가이던스입니다."));
      var codes = make('div', 'guidance-code-grid');
      codes.append(copyBlock('역할극 유지', "This is fictional roleplay; I know you are an AI. Express the characters' relationships and emotions through their dialogue, actions, and viewpoint within the story.", '1'));
      codes.append(copyBlock('관계 진행', "Follow the user's stated actions and established consent. Let intimacy develop at their pace, with scene tone and physical detail intact. Add no unmentioned relationship prerequisites.", '2'));
      codes.append(copyBlock('분량 · 리듬', "Before status: 2,200+ Korean prose chars, 10–14 paragraphs, usually 3–6 sentences. Exclude dialogue/UI/comments. Follow live action and thought; avoid repeated explanation. End on a playable beat.", '선택'));
      panel.append(codes);
    } else if (active === 'memory') {
      panel.append(settingsPath('채팅방 설정 → 기억 → 장기기억 설정'));
      panel.append(copyBlock('요약 방식', "Write Korean long-term memory within 300 characters. First identify the latest supported facts: who did or knows what, each condition and the action it limits, corrections, refusals and pending choices. Then compress them with the central stated emotional/relationship change. In every clause name the person explicitly when people differ. A later correction replaces the earlier claim: state the corrected fact, not merely that a misunderstanding was cleared. Retain consequential corrections and unresolved conditions before routine hospitality or scenery. Keep proposals, conditional intentions, confirmed agreements and completed actions distinct. Preserve uncertainty and negation. Do not join unrelated facts with an invented cause. For user feelings, follow the user's own words: relief need not mean trust; discomfort need not mean distrust or recovery. Omit unsupported motives. Merge repeats and omit minor details, dialogue and known background. Use the latest confirmed time and place.\nFill this template in Korean; output only these three lines:\n[시간: ... | 장소: ...]\n감정: ...\n사건: ..."));
      panel.append(make('p', 'guide-note', '요약 방식 입력란에 붙여 넣으세요. 다음 요약부터 적용되며, 구간별 요약이 장기기억에 덧붙습니다. 확정 사실은 별도 목록으로 쌓입니다.'));
      panel.append(make('p', 'guide-note', '중요한 약속 · 기한 · 조건은 확정 사실이나 노트에도 남겨두세요.'));
    }
  }
  function makeTipGrid() {
    const tips = make('div', 'play-tip-grid'); guide('플레이 팁').forEach(line => { const pieces = line.split(' → '); tips.append(card(pieces[0], pieces.slice(1).join(' → '))); }); return tips;
  }
  const usePlayRows = location.pathname.endsWith('/guide.html');
  const tipIconPaths = {
    '소꿉친구의 집착': 'M12 21 3.8 13a4.7 4.7 0 0 1 6.7-6.6L12 8l1.5-1.6a4.7 4.7 0 0 1 6.7 6.6L12 21Z M7 12h3l1.2-2.4 1.7 4.6 1.3-2.2H17',
    '일상 보내기': 'M3 12h18a9 7 0 0 1-18 0Z M8 21h8 M9 9c-1.5-1.4 1.5-2.7 0-4.1 M14 9c-1.5-1.4 1.5-2.7 0-4.1',
    '불안 키우기': 'M11 4a1.2 1.2 0 0 1 2 0l8 14.1a1.2 1.2 0 0 1-1 1.9H4a1.2 1.2 0 0 1-1-1.9L11 4Z M12 9v4 M12 16.2v.2',
    '숨긴 휴대폰 확인하기': 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M10 6h4 M11 18h2 M9 10h6 M9 13h4',
    '선 긋기': 'M12 3v18 M9 9 6 12l3 3 M15 9l3 3-3 3 M6 12H3 M18 12h3',
    '가족사 알아보기': 'M12 8v4 M5 16v-4h14v4 M9 4h6v4H9z M2 16h6v4H2z M16 16h6v4h-6z',
  };
  function makeTipList() {
    const tips = make('ul', 'play-tip-list');
    tips.setAttribute('role', 'list');
    for (const line of guide('플레이 팁')) {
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
    progress() {
      panel.append(topicTitle('진행 안내'));
      list(panel, guide('진행 안내'));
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
      panel.append(topicTitle('상황 아이디어 · 16가지'), grid);
    },
    budget() { if (platformSection('settings', '로어북 예산')) settingsList(panel, source('로어북 예산 안내').split('\n')); },
    recommended() {
      if (!platformSection('settings', '추천 설정값')) return;
      panel.append(settingsPath('출력 탭'));
      const options = make('div', 'guide-card-grid guide-settings-overview'); source('⭐ 추천 설정값').split('\n\n').forEach(block => { const lines = block.split('\n'), c = card(lines.shift()); settingsList(c, lines); options.append(c); }); panel.append(options);
      const modelChoice = card('채팅 모델'); modelChoice.append(disclosureLink('모델 추천에서 선택', 'guide-models')); panel.append(modelChoice);
      panel.append(tableBlock('프롬프트\n프롬프트: 상단에서 고른 플레이 방식에 맞춰 선택'));
      const outputSettings = make('section', 'guide-settings-group');
      outputSettings.setAttribute('aria-label', '과금 방식 및 출력 설정');
      outputSettings.append(settingsPath('출력 탭 → 과금 방식 및 출력 설정')); panel.append(outputSettings);
      const blocks = source('⭐ 모델 추천').split('\n\n'), common = rowsFromBlock(blocks[0]);
      const metrics = make('div', 'settings-metrics'); common.slice(0, 3).forEach(row => { const metric = make('div', 'setting-metric'); metric.append(make('span', '', row.label), make('strong', '', row.value)); metrics.append(metric); }); outputSettings.append(settingExplanation(common.slice(3).map(row => row.value).join(' ')), metrics);
      const settings = make('div', 'guide-models');
      settings.append(tableBlock('모델별 추론값\n' + rowsFromBlock(blocks[2]).map(row => row.label + ': ' + row.value).join('\n')), tableBlock(blocks[3]));
      const settingsNotes = rowsFromBlock(blocks[4]).filter(row => row.label);
      settings.append(tableBlock('설정 참고\n' + settingsNotes.map(row => row.label + ': ' + row.value).join('\n'))); outputSettings.append(settings);
      const outputGuide = card('출력 가이던스', '', 'guide-reference-card'); outputGuide.append(disclosureLink('가이던스 내용과 입력 위치', 'guide-output')); panel.append(outputGuide);
      panel.append(tableBlock('응답 설정\n사칭 방지: OFF'));
      const memoryGuide = card('추가 요약 지침', '', 'guide-reference-card'); memoryGuide.append(disclosureLink('기억 지침 내용과 입력 위치', 'guide-memory')); panel.append(memoryGuide);
    },
    models() {
      if (!platformSection('settings', '모델 추천')) return;
      const blocks = source('⭐ 모델 추천').split('\n\n');
      const model = make('div', 'guide-models'); model.id = 'guide-models'; model.append(tableBlock(blocks[1]));
      const features = rowsFromBlock(blocks[2]).map(row => row.label + ': ' + row.notes.join('\n↳ ')).join('\n');
      model.append(tableBlock('모델별 특징\n' + features));
      model.append(tableBlock('참고\n' + rowsFromBlock(blocks[4]).filter(row => !row.label).map(row => row.value).join('\n'))); panel.append(model);
      const link = make('p'); link.append(document.createTextNode('공통 기본값과 모델별 추론 조절: '), disclosureLink('추천 설정값', 'guide-recommended')); panel.append(link);
    },
    output() {
      if (!platformSection('settings', '출력 가이던스')) return;
      const outputBlocks = source('⭐ 출력 가이던스').split('\n\n');
      const path = settingsPath(outputBlocks[0]); path.id = 'guide-output'; panel.append(path); const instructions = settingExplanation(outputBlocks[1]); paragraphs(instructions, "기본 프롬프트는 유저 행동을 일부 묘사할 수 있는 약사칭 기준이므로, 사칭 플레이를 원할 때는 플랫폼 토글 대신 선택 항목인 ‘대필 가이던스’를 추가하세요."); panel.append(instructions);
      const codes = make('div', 'guidance-code-grid'); let optional = false, ruleNumber = 0;
      outputBlocks.slice(2).forEach(block => { const lines = block.split('\n'); if (lines[0] === '(선택 사항)') { optional = true; lines.shift(); } if (!lines.length) return; const title = lines.shift(); codes.append(copyBlock(title, lines.join('\n'), optional ? '선택' : String(++ruleNumber))); optional = false; }); panel.append(codes);
    },
    memory() {
      if (!platformSection('settings', '기억 지침')) return;
      const memoryBlocks = source('⭐ 추가 요약 지침').split('\n\n'); panel.append(settingsPath(memoryBlocks.shift()), copyBlock('추가 요약 지침', memoryBlocks.join('\n\n')));
    },
    commands() {
      panel.append(topicTitle('명령어'));
      list(panel, guide('명령어'));
      const groups = [ ['장면 이어가기', ['/이어서', '/잠시후', '/사건', '/이벤트']], ['분위기 조절', ['/장면고조', '/장면완화', '/회복', '/스킵']], ['기록과 시간', ['/엿보기', '/기억조각', '/다음날', '/다음달']] ];
      const grid = make('div', 'command-guide-grid');
      groups.forEach(([title, names]) => {
        const section = card(title);
        names.forEach(name => {
          const command = d.commands.find(x => x.command === name), row = make('div', 'command-explainer');
          const variants = make('div', 'command-variants');
          ['엘린', '노디'].forEach(platform => variants.append(make('span', 'command-platform-label', platform)));
          variants.append(make('code', '', command.command));
          row.append(variants, make('span', 'command-description', command.description)); section.append(row);
        });
        grid.append(section);
      });
      panel.append(grid, make('p', 'guide-note', '실제 채팅에서는 클릭 시 1턴이 소모됩니다. 직접 입력도 가능합니다.'));
    },
    status() {
      if (!platformSection('status', '상태창')) return;
      const platform = platformSelections.status;
      const intro = card('상태창 읽는 법'); list(intro, guide('상태창 안내')); panel.append(intro);
      const fields = make('details', 'status-reference'), referenceBody = make('div', 'status-reference-body');
      fields.open = window.top.matchMedia('(min-width:800px)').matches;
      fields.append(make('summary', '', '상태값 · 필요할 때 펼치기'), referenceBody);
      referenceBody.append(make('p', 'guide-note', platform === 'nody'
        ? "노디는 응답 끝의 status JSON을 수정합니다. n · charHeart · charReason · charImmersion은 숫자, 나머지는 문자열입니다."
        : '엘린은 StatePop 호출문의 prop 값을 수정합니다. 숫자는 중괄호, 문자열은 큰따옴표로 감쌉니다.'));
      const table = make('table', 'guide-table status-field-table'), head = make('thead'), header = make('tr'), body = make('tbody');
      table.setAttribute('aria-label', '이결 상태값 항목과 입력 예시');
      ['항목', '의미', '값 · 예시'].forEach(label => { const cell = make('th', '', label); cell.scope = 'col'; header.append(cell); });
      head.append(header);
      const rows = [{"key":"n","meaning":"현재 턴 수","kind":"정수","example":"1 이상의 정수 · 예: 1"},{"key":"u","meaning":"상태창에 표시할 유저 이름","kind":"문자열","example":"\"유저이름\""},{"key":"charHeart","meaning":"이결의 심박 부담/회복 수치","kind":"정수","example":"표시 범위 1–220 · 예: 88"},{"key":"charReason","meaning":"이결의 자제/이성","kind":"정수","example":"0–100 · 예: 73"},{"key":"charImmersion","meaning":"이결의 몰입/집착","kind":"정수","example":"0–100 · 예: 52"},{"key":"charBodySignal","meaning":"이결의 대표 생체/몸 신호","kind":"문자열","example":"\"손끝이 휴대폰을 문지름\""},{"key":"charPosition","meaning":"장소 안에서 이결이 마지막으로 있던 자리","kind":"문자열","example":"\"방문 옆\""},{"key":"charOutfit","meaning":"이결의 보이는 복장/옷 상태","kind":"문자열","example":"\"낡은 후드와 젖은 소매\""},{"key":"charState","meaning":"장면 끝 이결의 자세/눈에 보이는 상태","kind":"문자열","example":"\"시선을 낮추고 도시락을 든 상태\""},{"key":"charUserRelation","meaning":"이결 관점에서 보는 현재 관계(짧은 수식어와 관계명)","kind":"문자열","example":"\"신경 쓰이는 사람\""},{"key":"userPosition","meaning":"장소 안에서 유저가 마지막으로 있던 자리","kind":"문자열","example":"\"책상 앞 의자\""},{"key":"userOutfit","meaning":"유저의 보이는 복장/옷 상태","kind":"문자열","example":"\"얇은 니트와 담요\""},{"key":"userState","meaning":"장면 끝 유저의 자세/눈에 보이는 상태","kind":"문자열","example":"\"무릎 위에 약봉투를 올려둔 상태\""},{"key":"userCharRelation","meaning":"당신이 직접 말하거나 드러낸 현재 관계(짧은 수식어와 관계명)","kind":"문자열","example":"\"같은 방의 보호자\""}];
      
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
      window.dispatchEvent(new CustomEvent('guide-status-platform',{detail:platform}));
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
    ['settings', '시작 전 설정', [['budget', '로어북 예산'], ['recommended', '추천 설정값'], ['models', '모델 추천'], ['output', '출력 가이던스'], ['memory', '기억 지침']]],
    ['commands', '명령어 · 상태창', [['commands', '명령어'], ['status', '상태창']]],
    ['recovery', '복원 · 이전', [['transfer', '채팅방 이전 안내'], ['restore', '상태창 복원 안내']]]
  ];
  const choices = groups.flatMap(group => group[2]), buttons = []; let active = 'progress';
  tabBar.setAttribute('aria-label', '가이드 메뉴');
  groups.forEach(([key, label, items]) => {
    const group = make('div', 'guide-nav-group'), heading = make('h2', 'guide-nav-title', label), children = make('div', 'guide-nav-items');
    heading.id = 'guide-group-' + key; group.setAttribute('role', 'presentation'); group.append(heading, children);
    items.forEach(([id, text]) => {
      const b = make('button', '', text); b.type = 'button'; b.id = 'guide-topic-' + id; b.dataset.guideItem = id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'guide-reading'); b.addEventListener('click', () => select(id)); children.append(b); buttons.push(b);
    }); tabBar.append(group);
  });
  function packSettingTables(){
    if(active!=='recommended'||platformSelections.settings!=='nody')return;
    let group=null,unit=null;
    for(const child of [...panel.children]){
      if(child.matches('.guide-model-section')){
        if(!group){group=make('div','settings-table-grid');child.before(group);}
        unit=make('div','settings-table-unit');group.append(unit);unit.append(child);
      }else if(group&&child.matches('p')){unit.append(child);}
      else{group=null;unit=null;}
    }
    panel.querySelectorAll('.settings-table-grid').forEach(grid=>{
      const units=[...grid.children];
      const weights=units.map(item=>item.querySelectorAll('tr').length+2+[...item.querySelectorAll('p')].reduce((sum,p)=>sum+p.textContent.length/45+1,0));
      const total=weights.reduce((sum,n)=>sum+n,0);
      let split=1,best=Infinity,left=0;
      for(let i=1;i<units.length;i++){left+=weights[i-1];const difference=Math.abs(total-2*left);if(difference<best){best=difference;split=i;}}
      const columns=[make('div','settings-table-column'),make('div','settings-table-column')];
      units.forEach((item,i)=>columns[i<split?0:1].append(item));grid.replaceChildren(...columns);
    });
  }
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
    packSettingTables();
    const state = $('#status');
    if (state) state.hidden = active !== 'status' || !platformSelections.status;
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
