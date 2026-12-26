const daily = document.getElementById('daily-body');

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function external(label, url, className) {
  const link = element('a', label, className);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

const sectionLabels = {
  study: ['逐段研讀', '沿着經文慢慢讀'],
  together: ['一起閱讀', '看見經文之間的連繫'],
  original: ['原文釋義', '細讀關鍵字'],
  context: ['歷史文化', '走進經文的世界'],
  today: ['今日應用', '把所讀的帶進生活'],
  questions: ['思考問題', '留一點空間思考'],
  action: ['一個可行回應', '從一小步開始'],
  news: ['新聞與代禱', '帶着經文看世界']
};
const iconPaths = {
  study: 'M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H4z M13 7a3 3 0 0 1 3-3h5v14h-4a4 4 0 0 0-4 3',
  together: 'M9 8H7a4 4 0 0 0 0 8h2 M15 8h2a4 4 0 0 1 0 8h-2 M8 12h8',
  original: 'M4 5h12 M10 3v2 M6 8c1 5 4 8 8 10 M14 8c-1 5-4 8-9 11 M15 21l4-10 4 10 M16.5 17h5',
  context: 'M3 9l9-6 9 6z M5 11v7 M10 11v7 M14 11v7 M19 11v7 M3 21h18',
  today: 'M3 11l9-8 9 8 M5 10v11h14V10 M10 21v-7h4v7',
  questions: 'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4 M12 18h.01 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  action: 'M6 12l4 4 8-9 M21 12a9 9 0 1 1-5-8',
  news: 'M4 5h16v16H4z M7 9h10 M7 13h4 M7 17h4 M14 13h3v4h-3z'
};
function sectionIcon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', iconPaths[id] || iconPaths.study);
  svg.append(path);
  return svg;
}
function youtubeVideoId(link) {
  let url;
  try { url = new URL(link); } catch { return null; }
  if (!['https:', 'http:'].includes(url.protocol)) return null;
  const [, route, segment] = url.pathname.split('/');
  let id;
  if (url.hostname === 'youtu.be') id = route;
  else if (['www.youtube.com', 'youtube.com', 'm.youtube.com', 'music.youtube.com',
    'www.youtube-nocookie.com', 'youtube-nocookie.com'].includes(url.hostname)) {
    if (route === 'watch') id = url.searchParams.get('v');
    if (['embed', 'shorts', 'live'].includes(route)) id = segment;
  }
  return /^[A-Za-z0-9_-]{11}$/.test(id ?? '') ? id : null;
}
function song(data, label, className) {
  const section = element('section', '', className);
  const copy = element('div', '', 'song-copy');
  copy.append(element('div', label, 'eyebrow'), element('h2', data.title),
    element('p', data.credit, 'song-credit'), element('p', data.note, 'song-note'));
  const media = element('div', '', 'song-media');
  const id = youtubeVideoId(data.url);
  if (id) {
    const player = element('iframe', '', 'song-player');
    player.title = data.title + '｜YouTube 播放器';
    player.loading = 'lazy';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.allow = 'encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.src = 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1';
    const watch = 'https://www.youtube.com/watch?v=' + id;
    media.append(player, external('在 YouTube 開啟', watch, 'listen'));
  } else {
    // Older entries may provide a publisher's page instead of a video.
    if (/^https:\/\//i.test(data.url)) {
      media.append(external('查看詩歌資料', data.url, 'listen'));
    }
    media.append(element('p', '暫未有可在站內播放的影片。', 'song-note'));
  }
  section.append(copy, media);
  return section;
}
function renderReading(reading) {
  const box = element('details', '', 'reading');
  const summary = element('summary');
  summary.append(element('span', reading.ref), element('span', '展開經文', 'reading-hint'));
  const verses = element('ol', '', 'verses');
  for (const [number, text] of reading.verses) {
    const line = element('li');
    line.append(element('span', String(number), 'verse-number'), element('span', text));
    verses.append(line);
  }
  box.append(summary, element('p', reading.summary, 'reading-overview'), verses,
    external('查閱經文', reading.url, 'source-link'));
  return box;
}

let imageDialog;
function showImage(card, trigger) {
  if (!imageDialog) {
    imageDialog = element('dialog', '', 'image-dialog');
    imageDialog.setAttribute('aria-labelledby', 'image-dialog-title');
    imageDialog.addEventListener('click', e => { if (e.target === imageDialog) imageDialog.close(); });
    imageDialog.addEventListener('close', () => { document.body.classList.remove('viewing-image'); });
    document.body.append(imageDialog);
  }
  const header = element('div', '', 'image-dialog-header');
  const title = element('h2', card.title);
  title.id = 'image-dialog-title';
  const close = element('button', '關閉', 'image-close');
  close.type = 'button';
  close.addEventListener('click', () => imageDialog.close());
  header.append(title, close);
  const img = element('img');
  img.src = card.image;
  img.alt = card.alt;
  const caption = element('div', '', 'image-dialog-caption');
  caption.append(element('p', card.caption), external('開啟原尺寸圖片', card.image),
    external('圖片來源與授權', card.sourceUrl));
  imageDialog.replaceChildren(header, img, caption);
  imageDialog.addEventListener('close', () => trigger.focus(), {once:true});
  document.body.classList.add('viewing-image');
  imageDialog.showModal();
}
function splitReference(text) {
  const pos = text.indexOf('｜');
  return pos < 0 ? ['', text] : [text.slice(0, pos), text.slice(pos + 1)];
}
function paragraphCard(text, id) {
  const card = element('div', '', 'text-card ' + id + '-card');
  const [ref, body] = splitReference(text);
  if (ref) card.append(element('div', ref, 'passage-label'));
  if (id === 'study' && ref) {
    const pos = body.indexOf('。');
    if (pos >= 0 && pos < 36) {
      card.append(element('h3', body.slice(0, pos)), element('p', body.slice(pos + 1)));
      return card;
    }
  }
  card.append(element('p', body));
  return card;
}
function artifactFigure(card) {
  const figure = element('figure');
  const zoom = element('button', '', 'artifact-image');
  zoom.type = 'button';
  zoom.setAttribute('aria-label', '放大圖片：' + card.title);
  const image = element('img');
  image.src = card.image;
  image.alt = card.alt;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.width = card.width;
  image.height = card.height;
  const hint = element('span', '按圖放大', 'zoom-hint');
  zoom.append(image, hint);
  zoom.addEventListener('click', () => showImage(card, zoom));
  const caption = element('figcaption');
  caption.append(element('span', card.kind, 'image-kind'), element('p', card.caption));
  const credit = element('div', '', 'image-credit');
  credit.append(external(card.credit, card.sourceUrl), document.createTextNode(' · '),
    external(card.license, card.licenseUrl));
  caption.append(credit);
  image.addEventListener('error', () => {
    zoom.hidden = true;
    caption.prepend(element('p', '圖片暫未載入，可按來源連結查看。', 'image-error'));
  }, {once:true});
  figure.append(zoom, caption);
  return figure;
}
function contextCard(card, paragraph) {
  const item = element('div', '', 'artifact-card');
  const figure = artifactFigure(card);
  const copy = element('div', '', 'artifact-copy');
  copy.append(element('p', card.era + ' · ' + card.place, 'artifact-meta'),
    element('h3', card.title), element('p', card.observe, 'artifact-observe'));
  if (card.caveat) copy.append(element('p', card.caveat, 'artifact-caveat'));
  if (paragraph) {
    const [ref, body] = splitReference(paragraph);
    const notes = element('details', '', 'artifact-notes');
    notes.append(element('summary', '經文連繫' + (ref ? ' · ' + ref : '')), element('p', body));
    copy.append(notes);
  }
  if (card.researchUrl) copy.append(external('館藏與研究資料', card.researchUrl, 'source-link'));
  item.append(figure, copy);
  return item;
}
function renderSection(entry) {
  const panel = element('details', '', 'daily-panel panel-' + entry.id);
  panel.id = entry.id;
  // Start with the reading and visual context visible; each section can collapse.
  panel.open = ['study', 'context'].includes(entry.id);
  const summary = element('summary');
  const icon = element('span', '', 'section-icon');
  icon.append(sectionIcon(entry.id));
  const heading = element('div', '', 'section-heading');
  const [label, hint] = sectionLabels[entry.id] || [entry.title, ''];
  const title = splitReference(entry.title)[1] === label ? hint : splitReference(entry.title)[1];
  heading.append(element('span', label, 'section-label'), element('h2', title));
  summary.append(icon, heading);
  const body = element('div', '', 'daily-panel-content');
  panel.append(summary, body);
  if (entry.id === 'context' && entry.cards?.length) {
    const gallery = element('div', '', 'artifact-gallery');
    const covered = new Set();
    for (const card of entry.cards) {
      gallery.append(contextCard(card, entry.paragraphs?.[card.paragraphIndex]));
      covered.add(card.paragraphIndex);
    }
    body.append(element('p', '從文物與圖像走近經文。點圖可放大，展開「經文連繫」可繼續研讀。', 'section-intro'), gallery);
    (entry.paragraphs ?? []).forEach((p, i) => { if (!covered.has(i)) body.append(paragraphCard(p, entry.id)); });
  } else {
    const prose = element('div', '', 'section-prose');
    for (const p of entry.paragraphs ?? []) prose.append(paragraphCard(p, entry.id));
    body.append(prose);
  }
  if (entry.items?.length) {
    const list = element('ol', '', 'response-list');
    for (const item of entry.items) list.append(element('li', item));
    body.append(list);
  }
  if (entry.links?.length) {
    const sources = element('details', '', 'section-sources');
    sources.append(element('summary', '延伸閱讀與來源 · ' + entry.links.length));
    const list = element('ul', '', 'links');
    for (const link of entry.links) {
      const item = element('li');
      item.append(external(link.label, link.url));
      list.append(item);
    }
    sources.append(list);
    body.append(sources);
  }
  return panel;
}
let readingModeHandler;
let sectionObserver;
function render(entry) {
  if (readingModeHandler) window.removeEventListener('hashchange', readingModeHandler);
  sectionObserver?.disconnect();
  if (imageDialog?.open) imageDialog.close();
  const article = element('article', '', 'daily-article');
  const readings = element('section', '', 'readings-section');
  readings.id = 'readings';
  readings.append(element('p', 'READ · 今日經文', 'eyebrow'), element('h2','在經文前停一停'),
    element('p','修訂共同經課 · 和合本修訂版。點選各段標題展開經文。','reading-source'));
  const readingGrid = element('div', '', 'reading-grid');
  for (const reading of entry.readings) readingGrid.append(renderReading(reading));
  readings.append(readingGrid);
  const navigation = element('nav', '', 'daily-subnav');
  navigation.setAttribute('aria-label', '今日研讀目錄');
  const navItems = [['readings','經文'],['study','逐段研讀'],['together','並讀'],['original','原文'],['context','歷史文化'],['today','今日應用'],['questions','思考'],['action','行動'],['news','新聞與代禱']];
  for (const [id, label] of navItems) {
    if (id !== 'readings' && !entry.sections.some(s => s.id === id)) continue;
    const link = element('a', label);
    link.href = '#' + id;
    link.addEventListener('click', () => revealSection(id));
    navigation.append(link);
  }
  const date = new Intl.DateTimeFormat('zh-HK',{dateStyle:'full',timeZone:'Asia/Hong_Kong'})
    .format(new Date(entry.date + 'T04:00:00Z'));
  const header = element('div', '', 'daily-title');
  header.append(element('p', date, 'eyebrow'), element('h1', entry.title),
    element('p', '每日經課深度研究', 'daily-subtitle'));
  const questions = entry.sections.find(s => s.id === 'questions');
  // Reflect on the readings before entering the deeper study, as requested.
  article.append(readings);
  if (questions) article.append(renderSection(questions));
  article.append(...entry.sections.filter(s => s.id !== 'questions').map(renderSection));
  const modeNav = element('nav', '', 'reading-modes');
  modeNav.setAttribute('aria-label', '閱讀方式');
  const studyLink = element('a', '逐項研讀'); studyLink.href = '#readings';
  const devotionLink = element('a', '整合靈修'); devotionLink.href = '#devotional';
  modeNav.append(devotionLink, studyLink);
  const devotion = element('article', '', 'devotional-article');
  devotion.id = 'devotional'; devotion.tabIndex = -1;
  if (entry.devotional?.paragraphs?.length) {
    devotion.append(element('p', '把經文讀進生活', 'eyebrow'),
      element('h2', entry.devotional.title),
      element('p', entry.devotional.subtitle, 'devotional-subtitle'));
    const devotionReadings = element('section', '', 'devotional-readings');
    devotionReadings.append(element('h3', '完整經課'));
    for (const reading of entry.readings) devotionReadings.append(renderReading(reading));
    devotion.append(devotionReadings);
    // Refer to the existing historical-cultural cards, without copying image data.
    const cards = entry.sections.find(s => s.id === 'context')?.cards ?? [];
    const placements = Array.isArray(entry.devotional.images) ? entry.devotional.images : [];
    const usedCards = new Set();
    entry.devotional.paragraphs.forEach((text, index) => {
      devotion.append(element('p', text));
      for (const placement of placements) {
        if (!placement || placement.afterParagraph !== index ||
            !Number.isInteger(placement.cardIndex) || usedCards.has(placement.cardIndex)) continue;
        const card = cards[placement.cardIndex];
        if (!card?.image) continue;
        usedCards.add(placement.cardIndex);
        const inline = element('div', '', 'artifact-card devotional-artifact');
        inline.append(artifactFigure(card));
        devotion.append(inline);
      }
    });
    const sources = element('details', '', 'section-sources');
    sources.append(element('summary', '經文、圖片與研究來源'));
    const list = element('ul', '', 'links');
    const seen = new Set();
    for (const link of [...entry.readings.map(r => ({label:r.ref,url:r.url})),
      ...entry.sections.flatMap(s => s.links ?? [])]) {
      if (seen.has(link.url)) continue;
      seen.add(link.url); const li = element('li');
      li.append(external(link.label,link.url)); list.append(li);
    }
    sources.append(list); devotion.append(sources);
  } else devotion.append(element('h2', '整合靈修'), element('p', '這篇研讀的整合靈修尚未刊登，可先閱讀逐項研讀。'));
  function setReadingMode() {
    const active = location.hash === '#devotional' || (!location.hash && !!entry.devotional?.paragraphs?.length);
    devotion.hidden = !active; article.hidden = active; navigation.hidden = active;
    studyLink.toggleAttribute('aria-current', !active);
    devotionLink.toggleAttribute('aria-current', active);
  }
  readingModeHandler = setReadingMode;
  window.addEventListener('hashchange', readingModeHandler);
  setReadingMode();
  daily.replaceChildren(song(entry.opening, '安靜 · 泰澤短誦', 'daily-opening'),
    header, modeNav, devotion, navigation, article, song(entry.closing, '回應 · 詩歌', 'daily-end'));
  revealSection(location.hash.slice(1))?.scrollIntoView();
  if ('IntersectionObserver' in window) {
    sectionObserver = new IntersectionObserver(entries => {
      for (const item of entries) if (item.isIntersecting) {
        for (const link of navigation.querySelectorAll('a')) {
          if (link.hash === '#' + item.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      }
    }, {rootMargin:'-10% 0px -55% 0px', threshold:0});
    for (const section of article.children) if (section.id) sectionObserver.observe(section);
  }
}
function revealSection(id) {
  const anchor = document.getElementById(id);
  if (anchor instanceof HTMLDetailsElement) anchor.open = true;
  return anchor;
}
// Fresh network requests on launch and on returning to the foreground.
let currentContent = null;
let refreshInProgress = false;
let wasHidden = document.visibilityState === 'hidden';
function freshUrl(path) {
  const url = new URL(path, location.href);
  url.searchParams.set('_fresh', String(Date.now()));
  return url;
}
async function checkSiteBuild() {
  try {
    const response = await fetch(freshUrl('./index.html'), {cache:'no-store'});
    if (!response.ok) return false;
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    const latest = page.querySelector('meta[name="site-build"]')?.content;
    const installed = document.querySelector('meta[name="site-build"]')?.content;
    if (!latest || latest === installed) return false;
    const url = new URL(location.href);
    // Do not loop if the hosting edge has not yet deployed all files.
    if (url.searchParams.get('_build') === latest) return false;
    url.searchParams.set('_build', latest);
    url.searchParams.set('_fresh', String(Date.now()));
    location.replace(url.href);
    return true;
  } catch { return false; }
}
function updateDateNotice(entry) {
  daily.querySelector('.date-notice')?.remove();
  const today = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Hong_Kong'}).format();
  if (entry.date !== today) daily.prepend(element('p','以下是最近刊登的研讀。今日篇章尚未上載。','reading-source date-notice'));
}
async function load() {
  if (refreshInProgress || document.visibilityState === 'hidden') return;
  refreshInProgress = true;
  try {
    if (await checkSiteBuild()) return;
    const response = await fetch(freshUrl('./daily.json'), {cache:'no-store'});
    if (response.ok) {
      const content = await response.text();
      const entry = JSON.parse(content);
      if (content !== currentContent) {
        render(entry);
        currentContent = content;
      }
      updateDateNotice(entry);
      return;
    }
    if (response.status !== 404) throw Error('daily API unavailable');
    if (currentContent !== null) return;
    daily.replaceChildren(element('h1','每日經課深度研究'), element('p','今日的研讀尚未上載。'),
      external('先閱讀今日經文','https://lectionary.library.vanderbilt.edu/daily-readings/'));
  } catch {
    // Keep the last successfully loaded article if a resumed app is offline.
    if (currentContent === null) daily.replaceChildren(element('h1','每日經課深度研究'), element('p','暫時載入不到研讀，請稍後重新整理。'),
      external('先閱讀今日經文','https://lectionary.library.vanderbilt.edu/daily-readings/'));
  } finally { refreshInProgress = false; }
}
const hash = location.hash;
if (hash === '#history' || hash === '#compare' || hash.startsWith('#event-')) location.replace('./explore.html' + hash);
else {
  window.addEventListener('hashchange', () => revealSection(location.hash.slice(1)));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') wasHidden = true;
    else if (wasHidden) { wasHidden = false; load(); }
  });
  window.addEventListener('pageshow', event => { if (event.persisted) load(); });
  load();
}
