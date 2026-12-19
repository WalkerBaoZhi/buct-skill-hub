'use strict';

const element = (id) => document.getElementById(id);
const input = element('skill-search');
const filters = [...document.querySelectorAll('[data-category][aria-pressed]')];
const cards = [...document.querySelectorAll('.skill-card')];
const nav = [...document.querySelectorAll('.nav-pill a')];
const info = {
  'buct-thesis-check': {
    example: '请帮我检查目录和参考文献的格式，只列出问题和需要我确认的地方，不修改原文。',
    scope: '适用于论文送审前的格式自查。以当年学院或导师要求为准，不代替正式审核。',
  },
  'buct-campus-guide': {
    example: '我想了解这项校园事务的公开办理流程。请告诉我应该核对哪些材料和联系方式。',
    scope: '只梳理公开信息。不能代办，不访问校园账号或私有系统。',
  },
  'buct-find-skills': {
    example: '我正在准备论文送审，有哪些 Skill 可以帮我做格式自查？先告诉我它们分别能做什么。',
    scope: '用于选择 Skill 和了解安装前的确认事项。不自动安装、不执行指令。',
  },
};
const views = {
  catalog: ['catalog-view', 'catalog-title'],
  detail: ['detail-view', 'detail-title'],
  guide: ['guide-view', 'guide-title'],
  contribute: ['contribute-view', 'contribute-title'],
};
let category = 'all';
let activeView;
const normalize = (text) => text.normalize('NFKC').toLocaleLowerCase().trim();
const dialog = element('install-dialog');

function renderResults() {
  const words = normalize(input.value).split(/\s+/u).filter(Boolean);
  let count = 0;
  for (const card of cards) {
    const text = normalize(`${card.textContent} ${card.dataset.aliases} ${card.dataset.slug}`);
    const visible = (category === 'all' || card.dataset.category === category) && words.every((word) => text.includes(word));
    card.hidden = !visible;
    if (visible) count += 1;
  }
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.category === category));
  element('result-count').textContent = String(count).padStart(2, '0');
  element('empty-results').hidden = count > 0;
  element('clear-search').hidden = !input.value;
  element('search-shortcut').hidden = Boolean(input.value);
}

function showView(focusHeading = false) {
  const path = location.hash.slice(1);
  const slug = path.startsWith('skill/') ? path.slice(6) : '';
  const card = cards.find((candidate) => candidate.dataset.slug === slug);
  const view = card ? 'detail' : path === 'guide' || path === 'contribute' ? path : 'catalog';
  if (dialog.open) dialog.close();
  if (card) {
    element('detail-category').textContent = `${card.querySelector('.chip').textContent} / ${slug}`;
    element('detail-title').textContent = card.querySelector('h3').textContent;
    element('detail-description').textContent = card.querySelector('p').textContent;
    element('detail-example').textContent = info[slug].example;
    element('detail-scope').textContent = info[slug].scope;
    element('copy-status').textContent = '';
  }
  for (const [key, [section]] of Object.entries(views)) element(section).hidden = key !== view;
  const sectionName = view === 'detail' ? 'catalog' : view;
  for (const link of nav) {
    if (link.hash === `#${sectionName}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const heading = element(views[view][1]);
  document.title = `BUCT Skill Hub · ${heading.textContent.replace(/。$/u, '')}`;
  if (focusHeading && (activeView !== view || view === 'detail')) {
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }
  activeView = view;
}

input.addEventListener('input', renderResults);
for (const filter of filters) filter.addEventListener('click', () => {
  category = filter.dataset.category;
  renderResults();
});
for (const suggestion of document.querySelectorAll('[data-query]')) suggestion.addEventListener('click', () => {
  input.value = suggestion.dataset.query;
  category = 'all';
  renderResults();
  input.focus();
});
element('clear-search').addEventListener('click', () => {
  input.value = '';
  renderResults();
  input.focus();
});
element('reset-search').addEventListener('click', () => {
  input.value = '';
  category = 'all';
  renderResults();
  input.focus();
});
window.addEventListener('hashchange', () => showView(true));
window.addEventListener('keydown', (event) => {
  const target = event.target;
  if (activeView !== 'catalog' || dialog.open || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || (target instanceof HTMLElement && target.closest('input, textarea, [contenteditable]'))) return;
  if (event.key === '/') {
    event.preventDefault();
    input.focus();
  }
});
element('open-install').addEventListener('click', () => {
  element('install-target').textContent = element('detail-title').textContent;
  dialog.showModal();
});
element('copy-example').addEventListener('click', async () => {
  const quote = element('detail-example');
  const status = element('copy-status');
  try {
    await navigator.clipboard.writeText(quote.textContent);
    status.textContent = '已复制示例。';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(quote);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
    status.textContent = '已选中示例，可手动复制。';
  }
});
renderResults();
showView();
