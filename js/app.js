// Dota Clicker — интерфейс, ввод, модальные окна и связка с игровым ядром.
import * as D from './data.js';
import * as C from './core.js';
import { icon, brandMark, heroArt, enemyArt, itemArt, arenaBackdrop, lootChestArt } from './art.js';

const dom = {
  app: document.getElementById('app'),
  topbar: document.getElementById('topbar'),
  view: document.getElementById('view'),
  nav: document.getElementById('bottomNav'),
  toasts: document.getElementById('toasts'),
  modalLayer: document.getElementById('modalLayer'),
};

let state = null;
const ui = {
  view: 'battle',
  buyAmount: 1,
  talentBranch: 'war',
  modalActions: [],
  modalDismissible: true,
  modalReturnFocus: null,
  onModalDismiss: null,
};
const rt = {
  activePointers: new Set(),
  holdTimer: null,
  lastTap: null,
  battleKey: '',
  bgZone: '',
  dpsAccum: 0,
  lastDpsAt: 0,
  lastHeaderAt: 0,
  lastAffordAt: 0,
  lastSaveAt: 0,
  saveWarned: false,
  announceTimer: null,
  shakeTimer: null,
  eventKey: null,
  goldRushKey: null,
  audioCtx: null,
  lastTapSoundAt: 0,
  swReady: false,
  booted: false,
  targetRefs: {},
};
const svg = icon;

// ───────────────────────────── Мелкие утилиты ─────────────────────────────
const esc = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const setText = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = n => Math.random() * n;
const plural = (n, one, few, many) => {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
};
const dayWord = n => plural(n, 'день', 'дня', 'дней');
const levelWord = n => plural(n, 'уровень', 'уровня', 'уровней');

function rewardText(reward = {}) {
  const parts = [];
  if (reward.gold) parts.push(`+${C.fmt(reward.gold)} золота`);
  if (reward.crystals) parts.push(`+${C.fmt(reward.crystals)} кристаллов`);
  if (reward.talentPoints) parts.push(`+${reward.talentPoints} ${plural(reward.talentPoints, 'очко', 'очка', 'очков')} талантов`);
  return parts.join(' · ') || 'Награда';
}

function sumHeroCost(hero, level, count) {
  const n = Math.min(count, 500 - level);
  let total = 0;
  for (let i = 0; i < n; i++) total += C.heroUpgradeCost(hero, level + i);
  return { count: n, total };
}

function hasMoreParent(view) {
  return ['more', 'talents', 'bosses', 'achievements', 'prestige', 'daily', 'settings'].includes(view);
}

// ───────────────────────────── Звук и тактильный отклик ─────────────────────────────
function ensureAudio() {
  try {
    if (!rt.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      rt.audioCtx = new AC();
    }
    if (rt.audioCtx.state === 'suspended') rt.audioCtx.resume().catch(() => {});
    return rt.audioCtx;
  } catch { return null; }
}

function playSfx(kind) {
  if (!state?.flags?.sound) return;
  const nowMs = performance.now();
  if (kind === 'tap' && nowMs - rt.lastTapSoundAt < 48) return;
  if (kind === 'tap') rt.lastTapSoundAt = nowMs;
  const ctx = ensureAudio();
  if (!ctx) return;
  const defs = {
    tap: [185, 105, 0.045, 'triangle', 0.024], crit: [560, 190, 0.12, 'sawtooth', 0.038],
    coin: [880, 1320, 0.12, 'sine', 0.032], kill: [260, 170, 0.08, 'triangle', 0.032],
    ability: [170, 540, 0.22, 'sawtooth', 0.04], level: [440, 880, 0.32, 'triangle', 0.042],
    buy: [320, 560, 0.1, 'sine', 0.035], error: [160, 108, 0.13, 'square', 0.022],
    victory: [520, 1040, 0.42, 'triangle', 0.048], chest: [280, 920, 0.36, 'sine', 0.042],
  };
  const def = defs[kind] || defs.tap;
  try {
    const t = ctx.currentTime;
    const [from, to, dur, type, vol] = def;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, from), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
    if (kind === 'victory' || kind === 'level') {
      const osc2 = ctx.createOscillator(); const gain2 = ctx.createGain();
      osc2.type = 'sine'; osc2.frequency.setValueAtTime(to * 1.25, t + 0.1);
      gain2.gain.setValueAtTime(0.0001, t + 0.1);
      gain2.gain.exponentialRampToValueAtTime(vol * 0.6, t + 0.14);
      gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.12 + dur);
      osc2.connect(gain2).connect(ctx.destination); osc2.start(t + 0.1); osc2.stop(t + 0.14 + dur);
    }
  } catch { /* звук не критичен для игры */ }
}

function haptic(pattern) {
  if (!state?.flags?.haptics) return;
  if (typeof navigator.vibrate === 'function') { try { navigator.vibrate(pattern); } catch { /* ignore */ } }
}

// ───────────────────────────── Тосты и модальные окна ─────────────────────────────
function toast(message, type = 'info', iconName = '', title = '') {
  if (!dom.toasts) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `${iconName ? `<span class="toast-icon">${svg(iconName)}</span>` : ''}<div class="toast-copy">${title ? `<b>${esc(title)}</b>` : ''}<span>${esc(message)}</span></div>`;
  dom.toasts.appendChild(el);
  while (dom.toasts.children.length > 4) dom.toasts.firstElementChild.remove();
  requestAnimationFrame(() => el.classList.add('is-visible'));
  setTimeout(() => {
    el.classList.remove('is-visible');
    setTimeout(() => el.remove(), 240);
  }, type === 'achievement' || type === 'level' ? 3400 : 2700);
}

function actionError(message, type = 'error') {
  toast(message || 'Действие недоступно.', type, type === 'error' ? 'alert' : 'info');
  if (type === 'error') playSfx('error');
}

function openModal({ title, overline = '', html = '', actions = [], dismissible = true, tone = '', iconName = '' }) {
  ui.modalActions = actions;
  ui.modalDismissible = dismissible;
  ui.modalReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  dom.modalLayer.hidden = false;
  dom.modalLayer.innerHTML = `
    <div class="modal-backdrop" data-modal-close></div>
    <section class="modal-card tone-${tone}" role="dialog" aria-modal="true" aria-labelledby="modalTitle" tabindex="-1">
      ${dismissible ? `<button type="button" class="modal-close" data-modal-close aria-label="Закрыть окно">${svg('close')}</button>` : ''}
      <div class="modal-head">
        ${iconName ? `<div class="modal-emblem">${svg(iconName)}</div>` : ''}
        <div><div class="eyebrow">${overline}</div><h2 id="modalTitle">${title}</h2></div>
      </div>
      <div class="modal-body">${html}</div>
      ${actions.length ? `<div class="modal-actions">${actions.map((a, i) => `<button type="button" class="btn ${a.kind || 'btn-secondary'} btn-wide" data-modal-action="${i}">${a.label}</button>`).join('')}</div>` : ''}
    </section>`;
  requestAnimationFrame(() => dom.modalLayer.classList.add('is-open'));
  const focusEl = dom.modalLayer.querySelector('[data-modal-action]') || dom.modalLayer.querySelector('[data-modal-close]') || dom.modalLayer.querySelector('.modal-card');
  setTimeout(() => { try { focusEl?.focus({ preventScroll: true }); } catch { /* ignore */ } }, 30);
}

function dismissModalWithCallback() {
  const cb = ui.onModalDismiss;
  ui.onModalDismiss = null;
  closeModal();
  if (typeof cb === 'function') cb();
}

function closeModal() {
  if (!dom.modalLayer || dom.modalLayer.hidden) return;
  dom.modalLayer.classList.remove('is-open');
  dom.modalLayer.hidden = true;
  dom.modalLayer.innerHTML = '';
  // Пока открыто окно, игровое время стоит на месте — не начисляем урон за прочитанные модалки.
  if (state) { state.lastTick = Date.now(); state.lastSeen = Date.now(); }
  ui.modalActions = [];
  ui.modalDismissible = true;
  ui.onModalDismiss = null;
  const focusEl = ui.modalReturnFocus;
  ui.modalReturnFocus = null;
  try { if (focusEl && document.contains(focusEl)) focusEl.focus({ preventScroll: true }); } catch { /* ignore */ }
}

function openConfirm({ overline = 'Подтверждение', title, html = '', confirmLabel = 'Подтвердить', cancelLabel = 'Отмена', kind = 'btn-gold', onConfirm }) {
  openModal({
    overline, title, html, tone: kind === 'btn-danger' ? 'danger' : '', iconName: kind === 'btn-danger' ? 'alert' : 'shield',
    actions: [
      { label: cancelLabel, kind: 'btn-secondary' },
      { label: confirmLabel, kind, onClick: onConfirm },
    ],
  });
}

function openGuide() {
  const firstRun = !state.flags.tutorialSeen;
  const markSeen = () => { state.flags.tutorialSeen = true; save(); };
  openModal({
    overline: firstRun ? 'Добро пожаловать, страж' : 'Краткое руководство',
    title: firstRun ? 'Твой рубеж ждёт' : 'Как играть',
    iconName: 'swords', tone: 'guide',
    html: `
      <p class="modal-lead">Тёмные земли наступают. Нажимай на врага, собирай золото и веди отряд сквозь десять рубежей каждой локации.</p>
      <div class="guide-steps">
        <div class="guide-step"><span class="guide-num">1</span><div><b>Жми или удерживай врага</b><small>Каждое касание — удар. Серия атак усиливает урон, а критические удары бьют особенно больно.</small></div></div>
        <div class="guide-step"><span class="guide-num">2</span><div><b>Способности и ультимейт</b><small>Q, W и E дают мощные эффекты. Шкала R заполняется от атак — когда она полна, высвободите «Гнев Древних».</small></div></div>
        <div class="guide-step"><span class="guide-num">3</span><div><b>Герои бьют сами</b><small>В «Героях» нанимай и улучшай бойцов. Их DPS работает, пока ты сражаешься, и даже офлайн — до 4 часов.</small></div></div>
        <div class="guide-step"><span class="guide-num">4</span><div><b>Собирай, развивайся, перерождайся</b><small>Улучшения, артефакты и таланты усиливают отряд. На 25-м рубеже открывается Алтарь Перерождения, а рейды и Рошан ждут смелых.</small></div></div>
      </div>
      <div class="guide-note">${svg('save')} Прогресс сохраняется в этом браузере автоматически. Добавь игру на экран «Домой», чтобы запускать её как приложение.</div>
      <p class="guide-disclaimer">Неофициальный фанатский проект. Не связан с Valve Corporation. Вся графика и тексты созданы для этой игры.</p>`,
    actions: [{ label: firstRun ? 'В бой!' : 'Понятно', kind: 'btn-gold', onClick: markSeen }],
  });
  ui.onModalDismiss = markSeen;
}

function openOfflineModal(sum) {
  const rows = [
    ['Время отсутствия', `${C.fmtTime(sum.elapsedMs)}${sum.capped ? ' (учтён лимит 4 ч)' : ''}`],
    ['Побед одержано', C.fmt(sum.kills)],
    ['Золото', `+${C.fmt(sum.gold)}`],
    ['Опыт', `+${C.fmt(sum.xp)}`],
    ['Кристаллы', `+${C.fmt(sum.crystals)}`],
    ['Пройдено рубежей', `+${sum.stagesGained}`],
  ];
  if (sum.levelsGained > 0) rows.push(['Новый уровень', `${sum.endLevel} (+${sum.levelsGained})`]);
  const achievements = sum.newAchievements?.length
    ? `<div class="offline-achievements"><b>${svg('trophy')} Новые достижения</b><span>${sum.newAchievements.map(a => esc(a.name)).join(' · ')}</span></div>` : '';
  const raidNote = sum.raidExpired ? `<div class="offline-warning">${svg('clock')} Активный рейд завершился, пока вас не было. Его можно начать заново.</div>` : '';
  openModal({
    overline: 'С возвращением', title: 'Отряд не сидел без дела', iconName: 'sparkles', tone: 'offline',
    html: `<p class="modal-lead">Пока вас не было, герои продолжали сражаться. Вот что удалось добыть:</p>
      <div class="offline-grid">${rows.map(([label, value]) => `<div class="offline-cell"><span>${label}</span><b>${value}</b></div>`).join('')}</div>
      ${achievements}${raidNote}
      <p class="modal-footnote">Офлайн-бой учитывает DPS героев и базовые удары. Максимум — 4 часа отсутствия.</p>`,
    actions: [{ label: 'Продолжить путь', kind: 'btn-gold' }],
  });
}

function openLootModal(res) {
  const cards = res.results.map(r => {
    const item = D.ITEM_MAP[r.itemId];
    const rarity = D.RARITIES[r.rarity];
    const stateNote = r.isNew ? 'Новый артефакт!' : (r.refund ? `Максимум · +${r.refund} кристаллов` : `Уровень ${r.level}`);
    return `<div class="loot-result rarity-${r.rarity}">
      <div class="loot-result-art">${itemArt(r.itemId)}</div>
      <div class="loot-result-info"><span class="loot-rarity" style="color:${rarity.color}">${rarity.label}</span><b>${esc(item.name)}</b><small>${stateNote}</small></div>
    </div>`;
  }).join('');
  const ach = res.newAchievements?.length
    ? `<div class="loot-achievements">${svg('trophy')} Новые достижения: ${res.newAchievements.map(a => esc(a.name)).join(' · ')}</div>` : '';
  openModal({
    overline: res.count === 10 ? 'Десять печатей вскрыты' : 'Добыча из ларца', title: 'Древний ларец',
    iconName: 'chest', tone: 'loot',
    html: `<div class="loot-summary"><span>Потрачено: <b>${res.spent}</b> ${svg('gem')}</span><span>Гарантия эпика через <b>${C.lootGuaranteeRemaining(state)}</b></span></div>
      <div class="loot-results ${res.count > 5 ? 'is-many' : ''}">${cards}</div>${ach}
      <p class="modal-footnote">Повторный артефакт повышает уровень и усиливает его эффект. На 25-м уровне повтор даёт кристаллы.</p>`,
    actions: [{ label: 'Отлично', kind: 'btn-gold' }],
  });
}

function openPrestigeResult(r) {
  openModal({
    overline: 'Новая жизнь началась', title: 'Перерождение завершено', iconName: 'phoenix', tone: 'prestige',
    html: `<div class="prestige-result-gain"><span>${svg('sparkles')}</span><b>+${r.gain}</b><small>${plural(r.gain, 'осколок души', 'осколка души', 'осколков душ')}</small></div>
      <p class="modal-lead">Теперь весь урон навсегда усилен на <b>+${(0.03 * state.souls * 100).toFixed(0)}%</b>, а золото — на <b>+${(0.015 * state.souls * 100).toFixed(1)}%</b>. Улучшения и рубеж сброшены, но герои, артефакты, таланты и трофеи остались с вами.</p>
      <p class="modal-footnote">Это перерождение №${r.prestige}. Впереди — новые рубежи и более щедрые награды.</p>`,
    actions: [{ label: 'Вернуться в бой', kind: 'btn-gold', onClick: () => navigate('battle') }],
  });
}

function openRaidResult(r) {
  const item = r.item ? D.ITEM_MAP[r.item.itemId] : null;
  const rewardItem = item ? `<div class="reward-item rarity-${item.rarity}">
      <div class="reward-item-art">${itemArt(item.id)}</div>
      <div><span class="reward-tag">${r.item.isNew ? 'Новый артефакт' : 'Артефакт усилен'}</span><b>${esc(item.name)}</b><small>${r.item.isNew ? 'Уровень 1' : `Уровень ${r.item.level}`}${r.item.refund ? ` · +${r.item.refund} кристаллов` : ''}</small></div>
    </div>` : '';
  const trophy = r.trophyPct ? `<div class="raid-trophy">${svg('trophy')} Вечный трофей: <b>+${Math.round(r.trophyPct * 100)}% ко всему урону</b></div>` : '';
  const title = r.type === 'roshan' ? 'Рошан повержен' : (r.firstKill ? 'Босс повержен' : 'Повторная победа');
  openModal({
    overline: r.type === 'roshan' ? 'Логово Рошана' : 'Рейд завершён', title, iconName: r.type === 'roshan' ? 'roshan' : 'skull', tone: 'victory',
    html: `<p class="modal-lead">${r.type === 'roshan' ? 'Древний страж глубин пал. Аегис снова принадлежит живым.' : `${esc(r.name)} не устоял перед вашим отрядом.`}</p>
      <div class="reward-row"><div><span>${svg('coin')}</span><b>+${C.fmt(r.gold)}</b><small>золота</small></div><div><span>${svg('gem')}</span><b>+${C.fmt(r.crystals)}</b><small>кристаллов</small></div><div><span>${svg('clock')}</span><b>${C.fmtTime(r.timeMs)}</b><small>время боя</small></div></div>
      ${rewardItem}${trophy}
      ${r.firstKill && r.type === 'boss' ? '<p class="modal-footnote">Награда за первое прохождение выдана полностью. Повторные победы приносят золото и кристаллы.</p>' : ''}
      ${r.type === 'roshan' ? '<p class="modal-footnote">Каждая следующая охота сложнее, но приносит больше кристаллов и новый уровень Аегиса.</p>' : ''}`,
    actions: [{ label: 'Продолжить', kind: 'btn-gold' }],
  });
}

// ───────────────────────────── Верхняя панель и навигация ─────────────────────────────
const NAV_ITEMS = [
  { id: 'battle', label: 'Битва', icon: 'swords' },
  { id: 'heroes', label: 'Герои', icon: 'helmet' },
  { id: 'items', label: 'Предметы', icon: 'gem' },
  { id: 'upgrades', label: 'Улучшения', icon: 'upgrade' },
  { id: 'more', label: 'Ещё', icon: 'grid' },
];

function renderTopbar() {
  dom.topbar.innerHTML = `
    <div class="topbar-row">
      <div class="brand">
        <span class="brand-mark">${brandMark()}</span>
        <div class="brand-text"><span class="brand-title">DOTA <em>CLICKER</em></span><span class="brand-sub">ХРОНИКИ ВЕЧНОЙ БИТВЫ</span></div>
      </div>
      <div class="resources" aria-label="Ресурсы">
        <div class="res-pill res-gold" title="Золото">${svg('coin')}<span id="resGold">0</span></div>
        <div class="res-pill res-crystals" title="Кристаллы">${svg('gem')}<span id="resCrystals">0</span></div>
      </div>
    </div>
    <div class="level-row">
      <button type="button" class="level-badge" data-action="nav" data-view="heroes" aria-label="Открыть героев и опыт">УР. <b id="resLevel">1</b></button>
      <div class="xp-track" aria-hidden="true"><div class="xp-fill" id="xpFill"></div></div>
      <span class="xp-text" id="xpText">0 / 70</span>
      <button type="button" class="talent-chip" id="talentChip" data-action="nav" data-view="talents" aria-label="Очки талантов">${svg('star')}<span id="resTalent">0</span></button>
    </div>`;
  rt.targetRefs = {};
  dom.resGold = document.getElementById('resGold');
  dom.resCrystals = document.getElementById('resCrystals');
  dom.resLevel = document.getElementById('resLevel');
  dom.xpFill = document.getElementById('xpFill');
  dom.xpText = document.getElementById('xpText');
  dom.talentChip = document.getElementById('talentChip');
  dom.resTalent = document.getElementById('resTalent');
}

function renderNav() {
  dom.nav.innerHTML = NAV_ITEMS.map(item => `
    <button type="button" class="nav-btn" data-action="nav" data-view="${item.id}" aria-label="${item.label}">
      <span class="nav-icon">${svg(item.icon)}<span class="nav-dot" hidden></span></span>
      <span class="nav-label">${item.label}</span>
    </button>`).join('');
}

function updateNav() {
  if (!dom.nav) return;
  const active = hasMoreParent(ui.view) ? 'more' : ui.view;
  dom.nav.querySelectorAll('.nav-btn').forEach(btn => {
    const on = btn.dataset.view === active;
    btn.classList.toggle('is-active', on);
    if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
  });
  const dot = dom.nav.querySelector('.nav-btn[data-view="more"] .nav-dot');
  if (dot) {
    const daily = C.getDailyInfo(state).canClaim;
    dot.hidden = !daily;
  }
}

function updateHeader() {
  if (!dom.resGold || !state) return;
  setText(dom.resGold, C.fmt(state.gold));
  setText(dom.resCrystals, C.fmt(state.crystals));
  setText(dom.resLevel, String(state.level));
  setText(dom.resTalent, String(state.talentPoints));
  const prog = C.getXpProgress(state);
  if (dom.xpFill) dom.xpFill.style.width = `${(prog.fraction * 100).toFixed(1)}%`;
  setText(dom.xpText, `${C.fmt(prog.xp)} / ${C.fmt(prog.need)}`);
  dom.talentChip?.classList.toggle('has-points', state.talentPoints > 0);
  dom.talentChip?.classList.toggle('no-points', state.talentPoints <= 0);
}

function updateAffordability() {
  if (!state) return;
  document.querySelectorAll('[data-cost-gold]').forEach(el => {
    const need = Number(el.dataset.costGold || 0);
    el.classList.toggle('is-unaffordable', state.gold < need);
    if (!el.dataset.costGold) el.classList.remove('is-unaffordable');
  });
  document.querySelectorAll('[data-cost-crystals]').forEach(el => {
    const need = Number(el.dataset.costCrystals || 0);
    el.classList.toggle('is-unaffordable', state.crystals < need);
  });
}

// ───────────────────────────── Навигация между экранами ─────────────────────────────
function navigate(view) {
  if (!state) return;
  stopHold();
  ui.view = view || 'battle';
  dom.app.dataset.screen = ui.view;
  renderCurrentView({ preserveScroll: false });
}

function renderCurrentView({ preserveScroll = false } = {}) {
  let oldScroll = 0;
  const oldScroller = dom.view.querySelector('.view-scroll');
  if (preserveScroll && oldScroller) oldScroll = oldScroller.scrollTop;

  if (ui.view === 'battle') {
    dom.view.innerHTML = battleMarkup();
    mountBattle();
  } else {
    dom.view.innerHTML = `<section class="page-view" aria-label="Раздел игры"><div class="view-scroll" id="viewScroll"><div class="page-wrap">${renderPage(ui.view)}</div></div></section>`;
    if (preserveScroll) {
      const scroller = dom.view.querySelector('.view-scroll');
      if (scroller) scroller.scrollTop = oldScroll;
    }
    if (ui.view === 'settings') updateSwStatus();
  }
  updateHeader();
  updateNav();
  updateAffordability();
}

function renderPage(view) {
  switch (view) {
    case 'heroes': return heroesMarkup();
    case 'items': return itemsMarkup();
    case 'upgrades': return upgradesMarkup();
    case 'more': return moreMarkup();
    case 'talents': return talentsMarkup();
    case 'bosses': return bossesMarkup();
    case 'achievements': return achievementsMarkup();
    case 'prestige': return prestigeMarkup();
    case 'daily': return dailyMarkup();
    case 'settings': return settingsMarkup();
    default: return moreMarkup();
  }
}

// ───────────────────────────── Битва: разметка и обновление ─────────────────────────────
function battleMarkup() {
  return `<section class="battle-view" id="battleView" aria-label="Поле боя">
    <div class="stage-strip" id="stageStrip"></div>
    <div class="arena" id="arena">
      <div class="arena-bg" id="arenaBg" aria-hidden="true"></div>
      <div class="arena-fog fog-a" aria-hidden="true"></div>
      <div class="arena-fog fog-b" aria-hidden="true"></div>
      <div class="arena-particles" id="arenaParticles" aria-hidden="true"></div>
      <div class="combat-top">
        <div class="enemy-heading"><span class="enemy-badge badge-normal" id="enemyBadge">ПРОТИВНИК</span><span class="enemy-name" id="enemyName">Враг</span></div>
        <div class="hp-line"><div class="hp-track" role="progressbar" aria-label="Здоровье противника" aria-valuemin="0" aria-valuemax="100" id="hpTrack"><div class="hp-ghost" id="hpGhost"></div><div class="hp-fill" id="hpFill"></div></div><span class="hp-num" id="hpText">0 / 0</span></div>
      </div>
      <div class="status-row">
        <div class="combo-badge is-idle" id="comboBadge"><span class="combo-x">×<b id="comboNum">0</b></span><span class="combo-label">серия</span><i class="combo-timer"><b id="comboTimerFill"></b></i></div>
        <div class="status-right">
          <div class="event-pill" id="eventPill" hidden></div>
          <div class="buff-pill" id="buffPill" hidden></div>
        </div>
      </div>
      <div class="wrath-banner" id="wrathBanner" hidden><span class="wrath-mark">${svg('flame')}</span><span class="wrath-title">Гнев Древних</span><b id="wrathTime"></b></div>
      <div class="enemy-zone" id="enemyZone" role="button" tabindex="0" aria-label="Атаковать врага">
        <div class="enemy-aura" id="enemyAura" aria-hidden="true"></div>
        <div class="enemy-shadow" aria-hidden="true"></div>
        <div class="enemy-art" id="enemyArt" aria-hidden="true"></div>
        <div class="hit-hint" id="hitHint">${svg('tap')}<span>Жми или удерживай</span></div>
        <div class="fx-layer" id="fxLayer" aria-hidden="true"></div>
      </div>
      <div class="announce" id="announce" aria-live="polite"></div>
      <div class="battle-bottom"><div class="ability-dock" id="abilityDock" role="group" aria-label="Активные способности">${abilityButtonsMarkup()}</div></div>
    </div>
  </section>`;
}

const ABILITY_SHORT = { q: 'Разлом', w: 'Темница', e: 'Призыв', r: 'Гнев' };

function abilityButtonsMarkup() {
  return ['q', 'w', 'e', 'r'].map(key => {
    const ab = D.ABILITIES[key];
    return `<button type="button" class="ability-btn ${key === 'r' ? 'ult-btn' : ''}" data-action="ability" data-key="${key}" aria-label="${esc(ab.name)}. ${esc(ab.desc)}">
      <span class="ability-ring">
        <span class="ability-ico">${svg(ab.icon)}</span>
        <span class="ability-cd"></span>
        <span class="ability-value"></span>
        <span class="ability-lock">${svg('lock')}</span>
      </span>
      <span class="ability-name">${ABILITY_SHORT[key]}</span>
      <span class="ability-key">${ab.label}</span>
    </button>`;
  }).join('');
}

function mountBattle() {
  rt.targetRefs = {};
  rt.battleKey = '';
  rt.bgZone = '';
  rt.eventKey = null;
  rt.goldRushKey = null;
  rt.dpsAccum = 0;
  rt.lastDpsAt = Date.now();
  dom.arena = document.getElementById('arena');
  dom.arenaBg = document.getElementById('arenaBg');
  dom.enemyZone = document.getElementById('enemyZone');
  dom.enemyArt = document.getElementById('enemyArt');
  dom.enemyAura = document.getElementById('enemyAura');
  dom.enemyBadge = document.getElementById('enemyBadge');
  dom.enemyName = document.getElementById('enemyName');
  dom.fxLayer = document.getElementById('fxLayer');
  dom.hpFill = document.getElementById('hpFill');
  dom.hpGhost = document.getElementById('hpGhost');
  dom.hpText = document.getElementById('hpText');
  dom.hpTrack = document.getElementById('hpTrack');
  dom.hitHint = document.getElementById('hitHint');
  dom.comboBadge = document.getElementById('comboBadge');
  dom.comboNum = document.getElementById('comboNum');
  dom.comboTimerFill = document.getElementById('comboTimerFill');
  dom.eventPill = document.getElementById('eventPill');
  dom.buffPill = document.getElementById('buffPill');
  dom.wrathBanner = document.getElementById('wrathBanner');
  dom.wrathTime = document.getElementById('wrathTime');
  dom.announce = document.getElementById('announce');
  dom.stageStrip = document.getElementById('stageStrip');
  dom.abilityDock = document.getElementById('abilityDock');
  dom.abilityEls = {};
  dom.abilityDock.querySelectorAll('.ability-btn').forEach(btn => {
    dom.abilityEls[btn.dataset.key] = { btn, value: btn.querySelector('.ability-value') };
  });
  dom.raidTimer = null;
  syncBattleTarget(true);
  buildArenaParticles();
  updateBattleLive(Date.now(), {});
}

function buildArenaParticles() {
  const host = document.getElementById('arenaParticles');
  if (!host) return;
  let html = '';
  for (let i = 0; i < 14; i++) {
    const style = `--x:${(4 + Math.random() * 92).toFixed(1)}%;--d:${(4 + Math.random() * 8).toFixed(1)}s;--delay:-${(Math.random() * 10).toFixed(1)}s;--s:${(1.5 + Math.random() * 3).toFixed(1)}px;--dx:${(Math.random() * 34 - 17).toFixed(0)}px`;
    html += `<i style="${style}"></i>`;
  }
  host.innerHTML = html;
}

function syncBattleMeta() {
  if (!dom.stageStrip) return;
  const now = Date.now();
  if (state.raid) {
    const raid = state.raid;
    dom.stageStrip.innerHTML = `<div class="stage-id"><span class="stage-kicker">${raid.type === 'roshan' ? 'ОХОТА НА РОШАНА' : 'РЕЙДОВЫЙ БОСС'}</span><span class="stage-zone">${esc(raid.title || raid.name)}</span></div>
      <div class="raid-controls"><span class="raid-timer">${svg('clock')}<b>${C.fmtClock(raid.endsAt - now)}</b></span><button type="button" class="mini-btn" data-action="retreat-raid">Отступить</button></div>`;
    dom.raidTimer = dom.stageStrip.querySelector('.raid-timer');
    rt.targetRefs.metaKey = `raid:${raid.id}:${raid.startedAt}`;
  } else {
    const info = C.getZoneInfo(state.stage);
    let dots = '';
    for (let w = 1; w <= 10; w++) {
      const cls = w < info.wave ? 'done' : w === info.wave ? 'current' : w === 10 ? 'boss' : w === 5 ? 'elite' : '';
      dots += `<i class="wave-dot ${cls}"></i>`;
    }
    dom.stageStrip.innerHTML = `<div class="stage-id"><span class="stage-kicker">РУБЕЖ ${state.stage}</span><span class="stage-zone">${esc(info.name)}</span></div>
      <div class="wave-info"><div class="wave-dots" aria-hidden="true">${dots}</div><span class="wave-label">${info.waveLabel}</span></div>`;
    dom.raidTimer = null;
    rt.targetRefs.metaKey = `stage:${state.stage}`;
  }
}

function syncBattleTarget(force = false) {
  if (ui.view !== 'battle' || !dom.enemyArt || !state) return;
  const raid = state.raid;
  const enemy = raid || state.enemy;
  if (!enemy) return;
  const enemyStage = state.stage;
  const info = C.getZoneInfo(enemyStage);
  const key = raid ? `raid:${raid.type}:${raid.id}:${raid.startedAt}` : `stage:${enemyStage}:${enemy.name}:${enemy.isElite ? 'e' : ''}${enemy.isBoss ? 'b' : ''}`;
  if (!force && key === rt.battleKey) return;
  rt.battleKey = key;
  if (rt.bgZone !== info.zone.id || force) {
    rt.bgZone = info.zone.id;
    dom.arenaBg.innerHTML = arenaBackdrop(info.zone.id);
  }
  const artKind = raid ? (raid.type === 'roshan' ? 'roshan' : (D.BOSS_MAP[raid.id]?.art || raid.art || 'ghoul')) : (enemy.art || enemy.kind || info.zone.enemyArt);
  dom.enemyArt.innerHTML = enemyArt(artKind);
  const isBoss = !!(raid || state.enemy.isBoss);
  dom.arena.classList.toggle('is-boss', isBoss);
  dom.arena.classList.toggle('is-elite', !raid && !!state.enemy.isElite);
  dom.arena.classList.toggle('is-roshan', !!(raid && raid.type === 'roshan'));
  dom.arena.classList.toggle('is-raid', !!raid);
  dom.arena.style.setProperty('--zone-accent', info.accent);
  dom.enemyAura.style.setProperty('--aura', raid?.accent || info.accent);

  let badge = 'ПРОТИВНИК', badgeCls = 'badge-normal';
  if (raid) { badge = raid.type === 'roshan' ? 'РОШАН' : 'РЕЙДОВЫЙ БОСС'; badgeCls = 'badge-raid'; }
  else if (state.enemy.isBoss) { badge = 'БОСС РУБЕЖА'; badgeCls = 'badge-boss'; }
  else if (state.enemy.isElite) { badge = 'ЭЛИТА'; badgeCls = 'badge-elite'; }
  dom.enemyBadge.textContent = badge;
  dom.enemyBadge.className = `enemy-badge ${badgeCls}`;
  dom.enemyName.textContent = enemy.name;
  dom.enemyZone.setAttribute('aria-label', `Атаковать: ${enemy.name}`);
  dom.enemyArt.classList.remove('spawn');
  void dom.enemyArt.offsetWidth;
  dom.enemyArt.classList.add('spawn');
  dom.hpFill.style.width = '100%';
  dom.hpGhost.style.width = '100%';
  dom.hitHint.classList.toggle('is-hidden', state.stats.kills > 0 || state.combo > 0);
  rt.lastDpsAt = Date.now();
  rt.dpsAccum = 0;
  syncBattleMeta();
  dom.arena.classList.remove('is-wrath');
}

function updateAbilityUI(key, now, stats) {
  const entry = dom.abilityEls?.[key];
  if (!entry) return;
  const { btn, value } = entry;
  const def = D.ABILITIES[key];
  if (key === 'r') {
    const activeUntil = state.ultActiveUntil || 0;
    const active = now < activeUntil;
    const charge = clamp(state.ultCharge || 0, 0, 100);
    btn.classList.toggle('is-active', active);
    btn.classList.toggle('is-ready', !active && charge >= 100);
    btn.classList.toggle('is-charging', !active && charge < 100);
    btn.classList.remove('is-locked', 'is-cooling');
    btn.style.setProperty('--pct', String(active || charge >= 100 ? 1 : charge / 100));
    btn.style.setProperty('--cd', '0');
    setText(value, active ? `${Math.ceil((activeUntil - now) / 1000)}с` : (charge >= 100 ? '' : `${Math.floor(charge)}%`));
    btn.setAttribute('aria-label', active ? `Гнев Древних активен ещё ${Math.ceil((activeUntil - now) / 1000)} сек.` : charge >= 100 ? 'Активировать Гнев Древних — ультимейт готов!' : `Гнев Древних. Заряд ${Math.floor(charge)}%.`);
    return;
  }
  if (!state.abilities?.[key]) {
    btn.classList.add('is-locked');
    btn.classList.remove('is-ready', 'is-cooling', 'is-charging');
    btn.style.setProperty('--pct', '0');
    btn.style.setProperty('--cd', '0');
    setText(value, '');
    btn.setAttribute('aria-label', `${def.name} — откроется на ${def.reqStage}-м рубеже`);
    return;
  }
  btn.classList.remove('is-locked', 'is-charging');
  const end = state.cooldowns?.[key] || 0;
  const remain = Math.max(0, end - now);
  if (remain > 0) {
    const total = def.cooldown / stats.cooldownRate;
    const fraction = clamp(remain / total, 0, 1);
    btn.classList.add('is-cooling'); btn.classList.remove('is-ready');
    btn.style.setProperty('--pct', String(fraction));
    btn.style.setProperty('--cd', String(fraction));
    setText(value, remain >= 1000 ? String(Math.ceil(remain / 1000)) : remain.toFixed(1).replace('.', ','));
    btn.setAttribute('aria-label', `${def.name}. Перезарядка ${Math.ceil(remain / 1000)} сек.`);
  } else {
    btn.classList.remove('is-cooling'); btn.classList.add('is-ready');
    btn.style.setProperty('--pct', '1'); btn.style.setProperty('--cd', '0');
    setText(value, '');
    btn.setAttribute('aria-label', `${def.name}. ${def.desc}`);
  }
}

function updateBattleLive(now, res = {}) {
  if (ui.view !== 'battle' || !dom.arena) return;
  const target = state.raid || state.enemy;
  if (!target) return;
  const ratio = clamp(target.hp / Math.max(1, target.maxHp), 0, 1);
  const pctWidth = `${(ratio * 100).toFixed(2)}%`;
  if (dom.hpFill) dom.hpFill.style.width = pctWidth;
  if (dom.hpGhost) dom.hpGhost.style.width = pctWidth;
  if (dom.hpFill) dom.hpFill.classList.toggle('is-low', ratio < 0.25);
  setText(dom.hpText, `${C.fmt(Math.ceil(Math.max(0, target.hp)))} / ${C.fmt(Math.ceil(target.maxHp))}`);
  if (dom.hpTrack) dom.hpTrack.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));

  const stats = C.getStats(state, now);
  const combo = state.combo || 0;
  setText(dom.comboNum, String(combo));
  if (dom.comboBadge) {
    dom.comboBadge.classList.toggle('is-idle', combo <= 0);
    dom.comboBadge.classList.toggle('is-max', combo >= stats.comboMax);
    dom.comboBadge.classList.toggle('is-hot', combo >= Math.floor(stats.comboMax * 0.6));
  }
  if (dom.comboTimerFill) {
    const remain = combo > 0 ? clamp(1 - (now - (state.lastTapAt || 0)) / D.BALANCE.comboWindowMs, 0, 1) : 0;
    dom.comboTimerFill.style.width = `${(remain * 100).toFixed(1)}%`;
  }
  if (dom.hitHint) dom.hitHint.classList.toggle('is-hidden', state.stats.kills > 0 || combo > 0);

  if (state.raid) {
    if (dom.raidTimer) {
      const remain = Math.max(0, state.raid.endsAt - now);
      const b = dom.raidTimer.querySelector('b');
      setText(b, C.fmtClock(remain));
      dom.raidTimer.classList.toggle('is-danger', remain <= 10000);
    }
  }

  // Случайное событие
  const activeEvent = state.activeEvent && state.activeEvent.endsAt > now ? state.activeEvent : null;
  const eventId = activeEvent?.id || '';
  if (rt.eventKey !== eventId) {
    rt.eventKey = eventId;
    if (dom.eventPill) {
      dom.eventPill.hidden = !activeEvent;
      if (activeEvent) {
        const ev = D.EVENTS[activeEvent.id];
        dom.eventPill.style.setProperty('--ev-color', ev.color);
        dom.eventPill.innerHTML = `${svg(ev.icon)}<span class="event-copy"><b>${esc(ev.name)}</b><small>${esc(ev.desc)}</small></span><em class="event-time"></em>`;
      } else dom.eventPill.innerHTML = '';
    }
  }
  if (activeEvent && dom.eventPill) {
    const timeEl = dom.eventPill.querySelector('.event-time');
    setText(timeEl, `${Math.max(0, Math.ceil((activeEvent.endsAt - now) / 1000))} с`);
  }

  // Золотая лихорадка (E)
  const goldRush = now < (state.goldRushUntil || 0);
  if (rt.goldRushKey !== goldRush) {
    rt.goldRushKey = goldRush;
    if (dom.buffPill) {
      dom.buffPill.hidden = !goldRush;
      dom.buffPill.innerHTML = goldRush ? `${svg('midas')}<span>Золотая лихорадка ×3</span><b class="buff-time"></b>` : '';
    }
  }
  if (goldRush && dom.buffPill) setText(dom.buffPill.querySelector('.buff-time'), `${Math.ceil((state.goldRushUntil - now) / 1000)} с`);

  // Гнев Древних
  const wrath = now < (state.ultActiveUntil || 0);
  if (dom.arena) dom.arena.classList.toggle('is-wrath', wrath);
  if (dom.wrathBanner) {
    dom.wrathBanner.hidden = !wrath;
    if (wrath) {
      setText(dom.wrathTime, `${Math.ceil((state.ultActiveUntil - now) / 1000)} с`);
      if (dom.wrathBanner.dataset.on !== '1') dom.wrathBanner.dataset.on = '1';
    }
  }

  for (const key of ['q', 'w', 'e', 'r']) updateAbilityUI(key, now, stats);

  // Всплывающие цифры автоурона
  if (res.dpsDamage > 0) rt.dpsAccum += res.dpsDamage;
  if (now - rt.lastDpsAt > 680 && rt.dpsAccum >= 1 && dom.enemyZone) {
    floatText(`−${C.fmt(Math.round(rt.dpsAccum))}`, dom.enemyZone.clientWidth * (0.63 + rand(0.08)), dom.enemyZone.clientHeight * (0.4 + rand(0.12)), 'dps');
    rt.dpsAccum = 0;
    rt.lastDpsAt = now;
  }
}

// ───────────────────────────── Визуальные эффекты боя ─────────────────────────────
function floatText(text, x, y, cls = 'normal') {
  if (!dom.fxLayer) return;
  const w = dom.fxLayer.clientWidth || 320;
  const h = dom.fxLayer.clientHeight || 360;
  const el = document.createElement('span');
  el.className = `float-text float-${cls}`;
  el.textContent = text;
  el.style.left = `${clamp(x + rand(26) - 13, 36, w - 36)}px`;
  el.style.top = `${clamp(y + rand(12) - 6, 70, h - 24)}px`;
  el.style.setProperty('--drift', `${(rand(28) - 14).toFixed(0)}px`);
  dom.fxLayer.appendChild(el);
  while (dom.fxLayer.children.length > 34) dom.fxLayer.firstElementChild.remove();
  setTimeout(() => el.remove(), 1000);
}

function spawnHitFx(x, y, crit = false) {
  if (!dom.fxLayer) return;
  const wrap = document.createElement('div');
  wrap.className = `hit-fx${crit ? ' is-crit' : ''}`;
  wrap.style.left = `${x}px`; wrap.style.top = `${y}px`;
  wrap.style.setProperty('--rot', `${(rand(90) - 45).toFixed(0)}deg`);
  wrap.style.setProperty('--drift1', `${(rand(40) - 20).toFixed(0)}px`);
  wrap.innerHTML = '<i class="fx-ring"></i><i class="fx-slash"></i><i class="fx-slash second"></i><i class="fx-spark s1"></i><i class="fx-spark s2"></i><i class="fx-spark s3"></i>';
  dom.fxLayer.appendChild(wrap);
  setTimeout(() => wrap.remove(), 520);
}

function shakeArena(style = 'hit') {
  if (!dom.arena) return;
  dom.arena.classList.remove('shake-hit', 'shake-crit', 'shake-ability');
  void dom.arena.offsetWidth;
  dom.arena.classList.add(`shake-${style}`);
  clearTimeout(rt.shakeTimer);
  rt.shakeTimer = setTimeout(() => dom.arena?.classList.remove('shake-hit', 'shake-crit', 'shake-ability'), 300);
}

function bumpCombo() {
  if (!dom.comboBadge) return;
  dom.comboBadge.classList.remove('bump');
  void dom.comboBadge.offsetWidth;
  dom.comboBadge.classList.add('bump');
}

function announceBanner(text, color = '#ffd36e') {
  if (!dom.announce || ui.view !== 'battle') return;
  dom.announce.textContent = text;
  dom.announce.style.setProperty('--announce-color', color);
  dom.announce.classList.remove('show');
  void dom.announce.offsetWidth;
  dom.announce.classList.add('show');
  clearTimeout(rt.announceTimer);
  rt.announceTimer = setTimeout(() => dom.announce?.classList.remove('show'), 1900);
}

function defaultOrigin() {
  if (!dom.enemyZone) return { x: 0, y: 0 };
  return { x: dom.enemyZone.clientWidth * 0.5, y: dom.enemyZone.clientHeight * 0.48 };
}

// ───────────────────────────── Обработка результатов боя ─────────────────────────────
function notifyUnlockedAbilities(ids) {
  for (const id of ids || []) {
    const def = D.ABILITIES[id];
    if (!def) continue;
    toast(`${def.name} — ${def.short}. Нажмите кнопку на панели способностей.`, 'ability', def.icon, 'Новая способность');
  }
}

function handleAchievements(list) {
  if (!list?.length) return;
  for (const a of list) {
    toast(`Награда: ${rewardText(a.reward)}`, 'achievement', 'trophy', `Достижение: ${a.name}`);
  }
  playSfx('coin');
}

function announceEvent(ev) {
  if (!ev) return;
  if (ev.type === 'instant') {
    toast(`${ev.name}: +${C.fmt(ev.gold)} золота и +${C.fmt(ev.crystals)} кристаллов.`, 'event', ev.icon, 'Случайное событие');
    announceBanner(`${ev.name}!`, ev.color);
    playSfx('coin');
    return;
  }
  toast(`${ev.name}: ${ev.desc}.`, 'event', ev.icon, 'Случайное событие');
  announceBanner(`${ev.name}!`, ev.color);
}

function handleKill(k, opts = {}) {
  if (!k) return;
  if (k.event) announceEvent(k.event);
  if (k.levelsGained > 0) {
    toast(`Получено ${k.levelsGained} ${plural(k.levelsGained, 'уровень', 'уровня', 'уровней')}. Не забудьте потратить очки талантов!`, 'level', 'star', `Уровень ${k.newLevel}`);
    playSfx('level');
    haptic(18);
  }
  if (k.unlockedAbilities?.length) notifyUnlockedAbilities(k.unlockedAbilities);
  if (opts.origin) {
    floatText(`+${C.fmt(k.gold)}`, opts.origin.x + 58, opts.origin.y + 28, 'gold');
    if (k.crystals > 0) floatText(`+${C.fmt(k.crystals)} ✦`, opts.origin.x - 54, opts.origin.y + 42, 'crystal');
  }
  if (opts.sound !== false) playSfx('kill');
  if (k.isBoss) { announceBanner('Босс рубежа повержен!', '#ffd36e'); haptic(24); }
}

function handleResultSideEffects(res, opts = {}) {
  if (!res) return;
  if (res.raidFailed) {
    toast(`${res.raidFailed.name}: время вышло. Рейд провален — попробуйте усилить отряд.`, 'error', 'clock');
    playSfx('error');
    haptic(28);
  }
  if (res.kill) handleKill(res.kill, { origin: opts.origin || null });
  if (res.raidResult) openRaidResult(res.raidResult);
  if (res.unlockedAbilities?.length) notifyUnlockedAbilities(res.unlockedAbilities);
  if (res.newAchievements?.length) handleAchievements(res.newAchievements);
}

function handleTickResult(res, now) {
  if (!res) return;
  if (res.expiredEvent) {
    const def = D.EVENTS[res.expiredEvent];
    if (def) toast(`Событие «${def.name}» завершилось.`, 'info', def.icon);
  }
  if (res.kills?.length) {
    const origin = ui.view === 'battle' ? defaultOrigin() : null;
    let gold = 0, crystals = 0;
    for (const k of res.kills) {
      handleKill(k, { origin: null });
      gold += k.gold || 0; crystals += k.crystals || 0;
    }
    if (origin) {
      floatText(`+${C.fmt(gold)}`, origin.x + 58, origin.y + 28, 'gold');
      if (crystals > 0) floatText(`+${C.fmt(crystals)} ✦`, origin.x - 54, origin.y + 42, 'crystal');
    }
  }
  if (res.raidFailed) {
    toast(`${res.raidFailed.name}: время вышло. Рейд провален — попробуйте усилить отряд.`, 'error', 'clock');
    playSfx('error'); haptic(28);
  }
  if (res.raidResult) openRaidResult(res.raidResult);
  if (res.newAchievements?.length) handleAchievements(res.newAchievements);
}

// ───────────────────────────── Атака и способности ─────────────────────────────
function doAttack(opts = {}) {
  if (ui.view !== 'battle' || !state || !dom.enemyZone || !dom.fxLayer) return;
  if (!dom.modalLayer.hidden) return;
  const now = Date.now();
  const origin = (Number.isFinite(opts.x) && Number.isFinite(opts.y))
    ? { x: opts.x, y: opts.y }
    : { x: dom.enemyZone.clientWidth * (0.5 + rand(0.16) - 0.08), y: dom.enemyZone.clientHeight * (0.45 + rand(0.12) - 0.06) };
  const res = C.attack(state, now, Math.random);
  spawnHitFx(origin.x, origin.y, res.crit);
  floatText(`−${C.fmt(res.damage)}${res.crit ? '!' : ''}`, origin.x, origin.y - 8, res.crit ? 'crit' : 'normal');
  bumpCombo();
  if (res.crit) { shakeArena('crit'); haptic(11); playSfx('crit'); }
  else { shakeArena('hit'); playSfx('tap'); }
  handleResultSideEffects(res, { origin });
  syncBattleTarget(false);
  updateBattleLive(now, {});
  updateHeader();
  if (res.kill || res.raidResult || res.raidFailed || res.newAchievements?.length) save();
}

function onAbilityClick(key) {
  if (ui.view !== 'battle') return;
  const now = Date.now();
  if (!D.ABILITIES[key]) return;
  if (key === 'r') {
    const res = C.activateUlt(state, now);
    if (!res.ok) {
      if (res.raidFailed) { toast('Рейд уже завершён.', 'info', 'clock'); syncBattleTarget(false); }
      else { toast(res.message, 'info', 'wrath'); }
      return;
    }
    playSfx('ability'); haptic([14, 24, 14]);
    announceBanner('Гнев Древних!', '#ff994c');
    spawnHitFx(defaultOrigin().x, defaultOrigin().y, false);
    handleResultSideEffects(res, {});
    save();
    syncBattleTarget(false);
    updateBattleLive(now, {});
    updateHeader();
    return;
  }
  const res = C.castAbility(state, key, now, Math.random);
  if (!res.ok) {
    const isCooldown = /Перезарядка/.test(res.message);
    toast(res.message, isCooldown ? 'info' : 'error', isCooldown ? 'clock' : 'lock');
    if (!isCooldown) playSfx('error');
    if (res.raidFailed) { syncBattleTarget(false); updateBattleLive(now, {}); }
    return;
  }
  playSfx('ability'); haptic(15);
  const origin = defaultOrigin();
  if (key === 'e') {
    announceBanner('Золотая лихорадка ×3', '#ffd36e');
    floatText('×3 золото', origin.x, origin.y - 26, 'ability e');
    spawnHitFx(origin.x, origin.y, false);
  } else {
    floatText(`−${C.fmt(res.damage)}`, origin.x, origin.y - 12, `ability ${key}`);
    spawnHitFx(origin.x, origin.y, key === 'q');
    shakeArena('ability');
    if (key === 'w') announceBanner('Ледяная темница!', '#8edfff');
  }
  handleResultSideEffects(res, { origin });
  save();
  syncBattleTarget(false);
  updateBattleLive(now, {});
  updateHeader();
}

function stopHold() {
  if (rt.holdTimer) { clearInterval(rt.holdTimer); rt.holdTimer = null; }
  rt.activePointers.clear();
}

function ensureHold() {
  if (rt.holdTimer) return;
  rt.holdTimer = setInterval(() => {
    if (rt.activePointers.size === 0 || ui.view !== 'battle' || !dom.modalLayer.hidden || document.hidden) { stopHold(); return; }
    const base = rt.lastTap || { x: dom.enemyZone?.clientWidth * 0.5 || 150, y: dom.enemyZone?.clientHeight * 0.45 || 140 };
    doAttack({ x: base.x + rand(28) - 14, y: base.y + rand(24) - 12 });
  }, D.BALANCE.holdIntervalMs);
}

function onViewPointerDown(e) {
  if (ui.view !== 'battle' || !state || !dom.enemyZone) return;
  if (!dom.modalLayer.hidden) return;
  if (typeof e.target.closest !== 'function') return;
  if (!e.target.closest('#enemyZone')) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  const rect = dom.enemyZone.getBoundingClientRect();
  const x = clamp(e.clientX - rect.left, 12, Math.max(12, rect.width - 12));
  const y = clamp(e.clientY - rect.top, 12, Math.max(12, rect.height - 12));
  rt.lastTap = { x, y };
  rt.activePointers.add(e.pointerId);
  doAttack({ x, y });
  ensureHold();
}

function onWindowPointerUp(e) {
  if (e && rt.activePointers.has(e.pointerId)) rt.activePointers.delete(e.pointerId);
  if (rt.activePointers.size === 0) stopHold();
}

// ───────────────────────────── Страницы разделов ─────────────────────────────
function pageHead(eyebrow, title, text) {
  return `<div class="page-head"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${text}</p></div>`;
}

function subpageHead({ eyebrow, title, right = '', lead = '' }) {
  return `<div class="subpage-head">
      <button type="button" class="icon-back" data-action="go-more" aria-label="Назад в меню разделов">${svg('arrowLeft')}</button>
      <div class="subpage-titles"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1></div>
      ${right ? `<div class="head-right">${right}</div>` : ''}
    </div>${lead ? `<p class="page-lead">${lead}</p>` : ''}`;
}

function segmentedControl() {
  return `<div class="segmented" role="group" aria-label="Сколько уровней покупать за раз">
    <button type="button" class="${ui.buyAmount === 1 ? 'is-active' : ''}" data-action="set-buy-amount" data-amount="1" aria-pressed="${ui.buyAmount === 1}">×1</button>
    <button type="button" class="${ui.buyAmount === 10 ? 'is-active' : ''}" data-action="set-buy-amount" data-amount="10" aria-pressed="${ui.buyAmount === 10}">×10</button>
  </div>`;
}

function summaryStrip(items) {
  return `<div class="summary-strip">${items.map(s => `<div class="summary-item"><span>${s.label}</span><b>${s.value}</b>${s.sub ? `<small>${s.sub}</small>` : ''}</div>`).join('')}</div>`;
}

function moreMarkup() {
  const daily = C.getDailyInfo(state);
  const bossesDone = C.bossesDefeatedCount(state);
  const spentTalents = C.countSpentTalents(state);
  const achCount = D.ACHIEVEMENTS.filter(a => state.achievements[a.id]).length;
  const card = (view, iconName, title, subtitle, cls = '', badge = '') => `<button type="button" class="hub-card ${cls}" data-action="nav" data-view="${view}">
      <span class="hub-icon">${svg(iconName)}</span>
      <span class="hub-text"><b>${title}</b><small>${subtitle}</small></span>
      ${badge ? `<span class="hub-badge">${badge}</span>` : ''}
      <span class="hub-arrow">${svg('chevronRight')}</span>
    </button>`;
  return `
    ${pageHead('Штаб стража', 'Все разделы', 'Таланты, рейды, награды и настройки — всё под рукой.')}
    <div class="hub-grid">
      ${card('talents', 'star', 'Таланты', spentTalents > 0 ? `Изучено рангов: ${spentTalents}` : 'Дерево из трёх путей', 'hub-talents', state.talentPoints > 0 ? String(state.talentPoints) : '')}
      ${card('bosses', 'skull', 'Боссы', 'Рейды и охота на Рошана', 'hub-bosses', `${bossesDone}/${D.BOSSES.length}`)}
      ${card('achievements', 'trophy', 'Достижения', `${achCount} из ${D.ACHIEVEMENTS.length} открыто`, 'hub-ach')}
      ${card('daily', 'gift', 'Дар дня', daily.canClaim ? 'Награда ждёт вас!' : `Серия: ${state.dailyStreak} ${dayWord(state.dailyStreak)}`, 'hub-daily', daily.canClaim ? '1' : '')}
      ${card('prestige', 'phoenix', 'Перерождение', C.prestigeGain(state) > 0 ? 'Доступно сейчас' : `С рубежа ${D.BALANCE.prestigeStage}`, 'hub-prestige', state.souls > 0 ? `${C.fmt(state.souls)} ✦` : '')}
      ${card('settings', 'sliders', 'Настройки', 'Звук, сохранение, установка', 'hub-settings')}
    </div>
    <button type="button" class="btn btn-ghost btn-wide more-guide" data-action="open-guide">${svg('book')} Как играть</button>
    <div class="more-stats">
      <div><span>Убито врагов</span><b>${C.fmt(state.stats.kills)}</b></div>
      <div><span>Лучший рубеж</span><b>${state.maxStage}</b></div>
      <div><span>Перерождений</span><b>${state.prestige}</b></div>
    </div>
    <p class="more-max">Максимум комбо: ${state.bestCombo} · Способностей применено: ${C.fmt(state.stats.abilityUses || 0)}</p>`;
}

function heroesMarkup() {
  const stats = C.getStats(state, Date.now());
  const ownedCount = C.countOwnedHeroes(state);
  return `
    ${pageHead('Ваш отряд', 'Герои', 'Нанимайте легендарных бойцов и повышайте их уровни. Каждый герой бьёт автоматически и даёт отряду уникальный пассивный бонус.')}
    ${summaryStrip([
      { label: 'Бойцов в отряде', value: `${ownedCount} / ${D.HEROES.length}` },
      { label: 'DPS отряда', value: C.fmt(stats.dps) },
      { label: 'Урон одной атаки', value: C.fmt(stats.tapBase) },
    ])}
    <div class="toolbar"><span class="toolbar-label">Покупать уровни</span>${segmentedControl()}</div>
    <div class="hero-list">${D.HEROES.map(h => heroCardMarkup(h)).join('')}</div>`;
}

function heroCardMarkup(hero) {
  const lvl = state.heroes[hero.id] || 0;
  const owned = lvl > 0;
  const rarity = D.RARITIES[D.HERO_RARITY[hero.id]];
  const dps = owned ? C.heroDpsAt(hero, lvl) : hero.baseDps;
  let cost, count;
  if (owned) { const many = sumHeroCost(hero, lvl, ui.buyAmount); cost = many.total; count = many.count; }
  else { cost = hero.cost; count = 1; }
  const afford = state.gold >= cost;
  return `<article class="hero-card ${owned ? 'is-owned' : 'is-unowned'} rarity-${D.HERO_RARITY[hero.id]}" style="--accent:${hero.accent};--rarity:${rarity.color}">
    <div class="hero-portrait">
      ${heroArt(hero.id)}
      ${owned ? `<span class="hero-level">Ур. ${lvl}</span>` : `<span class="hero-lock">${svg('lock')}</span>`}
    </div>
    <div class="hero-body">
      <div class="hero-headline"><h3>${esc(hero.name)}</h3><span class="chip role-chip">${esc(hero.role)}</span></div>
      <div class="hero-epithet">${esc(hero.epithet)} <i>·</i> <span class="rarity-word">${rarity.label}</span></div>
      <div class="hero-stats"><span class="hero-dps">${svg('sword')} <b>${C.fmt(dps, dps < 10 ? 1 : 0)}</b> DPS</span><span class="hero-passive">${esc(hero.passiveText)}</span></div>
      <button type="button" class="btn btn-wide ${owned ? 'btn-primary' : 'btn-gold-soft'} hero-action ${afford ? '' : 'is-unaffordable'}" data-action="${owned ? 'upgrade-hero' : 'buy-hero'}" data-id="${hero.id}" data-cost-gold="${cost}">
        <span class="hero-action-main">${owned ? `${svg('plus')} Улучшить ×${count}` : `${svg('helmet')} Нанять героя`}</span>
        <span class="btn-cost">${svg('coin')} ${C.fmt(cost)}</span>
      </button>
    </div>
  </article>`;
}

function itemCardMarkup(item) {
  const level = state.items[item.id] || 0;
  const owned = level > 0;
  const rarity = D.RARITIES[item.rarity];
  const shownLevel = owned ? level : 1;
  const modsText = C.itemModsText(item, shownLevel);
  let actionHtml = '';
  if (owned) {
    if (level >= D.BALANCE.itemMaxLevel) {
      actionHtml = `<div class="item-max">${svg('check')} Максимальный уровень</div>`;
    } else {
      const cost = C.itemUpgradeCost(item, level);
      actionHtml = `<button type="button" class="btn btn-primary btn-wide item-action ${state.gold >= cost ? '' : 'is-unaffordable'}" data-action="upgrade-item" data-id="${item.id}" data-cost-gold="${cost}">
        <span>${svg('plus')} Улучшить до ур. ${level + 1}</span><span class="btn-cost">${svg('coin')} ${C.fmt(cost)}</span></button>`;
    }
  } else if (item.source === 'roshan') {
    actionHtml = `<div class="item-source-note">${svg('roshan')} Только за победу над Рошаном</div>`;
  } else if (item.priceGold) {
    actionHtml = `<button type="button" class="btn btn-gold-soft btn-wide item-action ${state.gold >= item.priceGold ? '' : 'is-unaffordable'}" data-action="buy-item" data-id="${item.id}" data-currency="gold" data-cost-gold="${item.priceGold}">
      <span>${svg('bag')} Купить артефакт</span><span class="btn-cost">${svg('coin')} ${C.fmt(item.priceGold)}</span></button>`;
  } else {
    const cost = item.crystalPrice || 0;
    actionHtml = `<button type="button" class="btn btn-gold-soft btn-wide item-action ${state.crystals >= cost ? '' : 'is-unaffordable'}" data-action="buy-item" data-id="${item.id}" data-currency="crystals" data-cost-crystals="${cost}">
      <span>${svg('gem')} Купить за кристаллы</span><span class="btn-cost">${svg('gem')} ${C.fmt(cost)}</span></button>`;
  }
  return `<article class="item-card rarity-${item.rarity} ${owned ? 'is-owned' : 'is-unowned'}" style="--rarity:${rarity.color};--item-accent:${item.accent}">
    <div class="item-art-box rarity-${item.rarity}">
      ${itemArt(item.id)}
      ${owned ? `<span class="item-level">${level}</span>` : ''}
    </div>
    <div class="item-body">
      <div class="item-title"><h3>${esc(item.name)}</h3><span class="rarity-tag">${rarity.label}</span></div>
      <div class="item-sub">${esc(item.subtitle)}</div>
      <div class="item-mods">${esc(modsText)}</div>
      <div class="item-lore">${esc(item.lore)}</div>
      ${actionHtml}
    </div>
  </article>`;
}

function itemsMarkup() {
  const ownedCount = C.countOwnedItems(state);
  const pityLeft = C.lootGuaranteeRemaining(state);
  const pityDone = D.BALANCE.lootPityLimit - pityLeft;
  const progress = clamp(pityDone / D.BALANCE.lootPityLimit, 0, 1) * 100;
  return `
    ${pageHead('Сокровищница', 'Предметы', 'Собирайте артефакты, чтобы навсегда усилить отряд. Покупайте их за золото и кристаллы, выбивайте из боссов или открывайте в Древнем ларце.')}
    <div class="collection-line"><div class="collection-copy"><span>Коллекция</span><b>${ownedCount} / ${D.ITEMS.length}</b></div><div class="collection-bar"><i style="width:${(ownedCount / D.ITEMS.length * 100).toFixed(1)}%"></i></div></div>
    <div class="loot-card">
      <div class="loot-head">
        <div class="loot-art">${lootChestArt()}</div>
        <div class="loot-copy">
          <div class="eyebrow">Древний ларец</div>
          <h3>Испытайте удачу</h3>
          <p>Случайный артефакт. Повтор повышает уровень и усиливает эффект.</p>
          <div class="pity-line"><span>Гарантия эпика через <b>${pityLeft}</b></span><span>${pityDone} / ${D.BALANCE.lootPityLimit}</span></div>
          <div class="pity-bar"><i style="width:${progress.toFixed(0)}%"></i></div>
        </div>
      </div>
      <div class="loot-actions">
        <button type="button" class="btn btn-gold loot-btn ${state.crystals >= D.BALANCE.lootCost ? '' : 'is-unaffordable'}" data-action="open-loot" data-count="1" data-cost-crystals="${D.BALANCE.lootCost}">
          <span>${svg('chest')} Открыть 1</span><span class="btn-cost">${svg('gem')} ${D.BALANCE.lootCost}</span>
        </button>
        <button type="button" class="btn btn-gold-soft loot-btn ${state.crystals >= D.BALANCE.lootCost10 ? '' : 'is-unaffordable'}" data-action="open-loot" data-count="10" data-cost-crystals="${D.BALANCE.lootCost10}">
          <span>${svg('chest')} Открыть 10</span><span class="btn-cost">${svg('gem')} ${D.BALANCE.lootCost10} <em>−10%</em></span>
        </button>
      </div>
      <div class="loot-odds">Шансы: <span style="color:${D.RARITIES.common.color}">обычный 42%</span> · <span style="color:${D.RARITIES.rare.color}">редкий 32%</span> · <span style="color:${D.RARITIES.epic.color}">эпический 18%</span> · <span style="color:${D.RARITIES.legendary.color}">легендарный 7%</span> · <span style="color:${D.RARITIES.mythic.color}">мифический 1%</span></div>
    </div>
    <h2 class="section-title">Артефакты <span>${ownedCount} / ${D.ITEMS.length}</span></h2>
    <div class="item-list">${D.ITEMS.map(itemCardMarkup).join('')}</div>`;
}

function upgradesMarkup() {
  const stats = C.getStats(state, Date.now());
  return `
    ${pageHead('Кузница и знамя', 'Улучшения', 'Постоянные улучшения для всех героев и атак. Цены растут, но каждый уровень делает отряд заметно сильнее.')}
    ${summaryStrip([
      { label: 'Урон атаки', value: C.fmt(stats.tapBase) },
      { label: 'DPS героев', value: C.fmt(stats.dps) },
      { label: 'Крит. удар', value: `${Math.round(stats.critChance * 100)}%`, sub: `×${stats.critMult.toFixed(2)}` },
    ])}
    <div class="toolbar"><span class="toolbar-label">Покупать уровни</span>${segmentedControl()}</div>
    <div class="upgrade-list">${D.UPGRADES.map(upgradeCardMarkup).join('')}</div>`;
}

function upgradeCardMarkup(u) {
  const level = state.upgrades[u.id] || 0;
  const atMax = level >= u.max;
  const n = Math.min(ui.buyAmount, u.max - level);
  const cost = C.upgradeCostMany(u.id, level, n);
  let action;
  if (atMax) action = `<div class="upgrade-maxed">${svg('check')}<span>Макс.</span></div>`;
  else action = `<button type="button" class="upgrade-buy ${state.gold >= cost ? '' : 'is-unaffordable'}" data-action="buy-upgrade" data-id="${u.id}" data-cost-gold="${cost}" aria-label="Купить ${u.name}"${n < ui.buyAmount ? ` title="Доступно только ${n} ур."` : ''}>
      <span class="buy-main">${svg('plus')} Купить${n > 1 ? ` ×${n}` : ''}</span>
      <span class="buy-cost">${svg('coin')} ${C.fmt(cost)}</span>
    </button>`;
  return `<article class="upgrade-card ${atMax ? 'is-max' : ''}" style="--upgrade-accent:#e3b563">
    <div class="upgrade-icon">${svg(u.icon)}</div>
    <div class="upgrade-body">
      <div class="upgrade-head"><h3>${esc(u.name)}</h3><span class="upgrade-level">Ур. ${level}${atMax ? ' · максимум' : ''}</span></div>
      <p class="upgrade-desc">${esc(u.desc)}</p>
      <div class="upgrade-value">${level > 0 ? esc(u.valueText(level)) : 'Ещё не изучено'}${!atMax ? `<span class="upgrade-next">${svg('chevronRight')} ${esc(u.valueText(level + 1))}</span>` : ''}</div>
    </div>
    ${action}
  </article>`;
}

function talentsMarkup() {
  const branchId = D.TALENT_BRANCHES[ui.talentBranch] ? ui.talentBranch : 'war';
  ui.talentBranch = branchId;
  const branch = D.TALENT_BRANCHES[branchId];
  const list = D.TALENTS.filter(t => t.branch === branchId).sort((a, b) => a.tier - b.tier);
  const branchPoints = id => D.TALENTS.filter(t => t.branch === id).reduce((sum, t) => sum + (state.talents[t.id] || 0), 0);
  const branchMax = id => D.TALENTS.filter(t => t.branch === id).reduce((sum, t) => sum + t.max, 0);
  const spent = C.countSpentTalents(state);
  const maxTotal = D.TALENTS.reduce((sum, t) => sum + t.max, 0);
  const tabs = Object.entries(D.TALENT_BRANCHES).map(([id, b]) => `<button type="button" class="branch-tab ${id === branchId ? 'is-active' : ''}" data-action="select-branch" data-branch="${id}" style="--branch:${b.color}" aria-pressed="${id === branchId}">
      <span class="branch-tab-icon">${svg(b.icon)}</span><span class="branch-tab-text"><b>${b.name}</b><small>${branchPoints(id)} / ${branchMax(id)}</small></span>
    </button>`).join('');
  const nodes = list.map((t, index) => {
    const info = C.talentInfo(state, t);
    const atMax = info.rank >= t.max;
    const pips = Array.from({ length: t.max }, (_, i) => `<i class="${i < info.rank ? 'on' : ''}"></i>`).join('');
    const reqNote = !info.reqOk && info.req ? `<div class="talent-req">${svg('lock')} Нужно: «${esc(info.req.name)}» — 2 ур.</div>` : '';
    const btnCls = atMax ? 'is-max' : info.canLearn ? 'is-available' : 'is-disabled';
    const btnLabel = atMax ? svg('check') : `${svg('plus')}<span>1</span>`;
    return `<div class="talent-row ${info.rank > 0 ? 'is-learned' : ''} ${info.reqOk ? '' : 'is-locked'}">
      <div class="talent-rail">${index > 0 ? '<i class="rail-line top"></i>' : ''}<div class="talent-icon">${svg(t.icon)}</div>${index < list.length - 1 ? '<i class="rail-line bottom"></i>' : ''}</div>
      <div class="talent-card">
        <div class="talent-head"><h3>${esc(t.name)}</h3><span class="talent-rank">${info.rank} / ${t.max}</span></div>
        <p>${esc(t.desc)}</p>
        <div class="talent-foot"><div class="talent-pips" aria-hidden="true">${pips}</div>${reqNote}</div>
      </div>
      <button type="button" class="talent-learn ${btnCls}" data-action="learn-talent" data-id="${t.id}" ${info.canLearn ? '' : 'aria-disabled="true"'} aria-label="Изучить талант ${esc(t.name)}">${btnLabel}</button>
    </div>`;
  }).join('');
  return `
    ${subpageHead({
      eyebrow: 'Дерево талантов', title: 'Таланты',
      right: `<span class="points-badge ${state.talentPoints > 0 ? 'has-points' : ''}">${svg('star')}<b>${state.talentPoints}</b></span>`,
      lead: 'Каждый новый уровень стража даёт очко таланта, а каждый пятый — ещё одно. Таланты сохраняются после перерождения.',
    })}
    <div class="branch-tabs" role="tablist" aria-label="Ветви талантов">${tabs}</div>
    <div class="talent-branch-head" style="--branch:${branch.color}"><div><span class="eyebrow">${branch.subtitle}</span><h2>${branch.name}</h2></div><small>Открывайте следующий талант, изучив предыдущий до 2-го ранга.</small></div>
    <div class="talent-tree" style="--branch:${branch.color}">${nodes}</div>
    <div class="talent-footer">
      <p>Изучено <b>${spent}</b> из ${maxTotal} рангов · Свободных очков: <b>${state.talentPoints}</b></p>
      <button type="button" class="btn btn-ghost btn-small" data-action="reset-talents">${svg('refresh')} Сбросить таланты · ${D.BALANCE.talentResetCost} ${svg('gem')}</button>
    </div>`;
}

function bossesMarkup() {
  const roshanUnlocked = state.maxStage >= D.ROSHAN.reqStage;
  const roshanHpNow = C.roshanHp(state);
  const defeated = C.bossesDefeatedCount(state);
  const trophy = C.getTrophyPct(state);
  const roshanReward = state.roshanKills === 0 ? 'Аегис — новый артефакт' : (state.items.aegis ? 'Аегис +1 уровень и кристаллы' : 'Аегис и кристаллы');
  const bossCards = D.BOSSES.map(b => {
    const unlocked = state.maxStage >= b.reqStage;
    const rec = state.bosses[b.id];
    const isDone = !!rec?.defeated;
    const drop = D.ITEM_MAP[b.drop];
    const dropRarity = D.RARITIES[drop.rarity];
    return `<article class="boss-card ${isDone ? 'is-defeated' : ''} ${unlocked ? 'is-unlocked' : 'is-locked'}" style="--boss-accent:${b.accent}">
      <div class="boss-art">${enemyArt(b.art)}${isDone ? `<span class="boss-stamp">${svg('check')} Повержен</span>` : ''}</div>
      <div class="boss-info">
        <div class="boss-headline"><h3>${esc(b.name)}</h3><span class="boss-req">${isDone ? `Побед: ${rec.kills}` : unlocked ? 'Доступен' : `Рубеж ${b.reqStage}`}</span></div>
        <div class="boss-title">${esc(b.title)}</div>
        <p class="boss-lore">${esc(b.lore)}</p>
        <div class="boss-stats"><span>${svg('heart')} ${C.fmt(b.hp)} HP</span><span>${svg('clock')} ${b.timeLimit} с</span><span>${svg('gem')} ${b.crystals}</span></div>
        <div class="boss-reward"><span class="boss-reward-icon">${svg('gift')}</span><span>Первая победа: <b style="color:${dropRarity.color}">${esc(drop.name)}</b>${isDone && rec.bestTimeMs ? ` · лучшее время ${C.fmtTime(rec.bestTimeMs)}` : ''}</span></div>
        <div class="boss-trophy">${svg('trophy')} Трофей: <b>+${Math.round(b.trophyPct * 100)}% ко всему урону</b> навсегда</div>
        ${unlocked
          ? `<button type="button" class="btn ${isDone ? 'btn-secondary' : 'btn-gold'} btn-wide boss-action" data-action="start-boss" data-id="${b.id}" ${state.raid ? 'aria-disabled="true"' : ''}>${svg('skull')} ${isDone ? 'Сразиться снова' : 'Бросить вызов'}</button>`
          : `<div class="boss-lock-note">${svg('lock')} Откроется на ${b.reqStage}-м рубеже · сейчас ${state.maxStage}</div>`}
      </div>
    </article>`;
  }).join('');
  return `
    ${subpageHead({
      eyebrow: 'Испытания', title: 'Боссы',
      right: `<span class="trophy-chip">${svg('trophy')}<b>+${Math.round(trophy * 100)}%</b></span>`,
      lead: 'Рейд-боссы сражаются на время. Успейте нанести весь урон до конца таймера — герои и способности помогут. За победу даются кристаллы, редкий артефакт и вечный трофей.',
    })}
    <article class="roshan-card ${roshanUnlocked ? 'is-unlocked' : 'is-locked'}">
      <div class="roshan-art">${enemyArt('roshan')}</div>
      <div class="roshan-body">
        <div class="eyebrow">Особый рейд · ${state.roshanKills > 0 ? `побед: ${state.roshanKills}` : 'первая охота'}</div>
        <h2>${D.ROSHAN.name}</h2><div class="roshan-subtitle">${D.ROSHAN.title}</div>
        <p>${D.ROSHAN.lore}</p>
        <div class="roshan-stats"><span>${svg('heart')} ${C.fmt(roshanHpNow)} HP</span><span>${svg('clock')} ${D.ROSHAN.timeLimit} с</span><span>${svg('gem')} ${D.ROSHAN.crystals}+</span></div>
        <div class="roshan-reward">${svg('roshan')} ${roshanReward}</div>
        ${roshanUnlocked
          ? `<button type="button" class="btn btn-gold btn-wide" data-action="start-roshan" ${state.raid ? 'aria-disabled="true"' : ''}>${svg('roshan')} ${state.roshanKills > 0 ? 'Начать охоту снова' : 'Начать охоту'}</button>`
          : `<div class="boss-lock-note">${svg('lock')} Охота откроется на ${D.ROSHAN.reqStage}-м рубеже · сейчас ${state.maxStage}</div>`}
      </div>
    </article>
    <h2 class="section-title">Рейд-боссы <span>${defeated} / ${D.BOSSES.length}</span></h2>
    <div class="boss-list">${bossCards}</div>`;
}

function achievementsMarkup() {
  const total = D.ACHIEVEMENTS.length;
  const done = D.ACHIEVEMENTS.filter(a => state.achievements[a.id]).length;
  const fraction = done / total;
  const cards = D.ACHIEVEMENTS.map(a => {
    const p = C.achievementProgress(state, a);
    const width = p.done ? 100 : clamp((p.raw / a.target) * 100, 0, 100);
    return `<article class="achievement-card ${p.done ? 'is-done' : ''}">
      <div class="ach-icon">${svg(a.icon)}${p.done ? `<span class="ach-check">${svg('check')}</span>` : ''}</div>
      <div class="ach-body">
        <div class="ach-head"><h3>${esc(a.name)}</h3>${p.done ? `<span class="ach-done">Получено</span>` : ''}</div>
        <p>${esc(a.desc)}</p>
        <div class="ach-progress"><div class="ach-bar"><i style="width:${width.toFixed(1)}%"></i></div><span>${C.fmt(p.raw)} / ${C.fmt(a.target)}</span></div>
        <div class="ach-rewards"><span class="ach-reward-label">${p.done ? 'Награда получена' : 'Награда'}:</span>${a.reward.gold ? `<span class="reward-chip">${svg('coin')} ${C.fmt(a.reward.gold)}</span>` : ''}${a.reward.crystals ? `<span class="reward-chip">${svg('gem')} ${C.fmt(a.reward.crystals)}</span>` : ''}</div>
      </div>
    </article>`;
  }).join('');
  return `
    ${subpageHead({ eyebrow: 'Летопись побед', title: 'Достижения', right: `<span class="points-badge"><b>${done}</b><span>/${total}</span></span>`, lead: 'Достижения открываются автоматически, а награды приходят сразу. Здесь нет ничего, что нужно забирать вручную.' })}
    <div class="ach-overview">
      <div class="ach-ring" style="--p:${(fraction * 360).toFixed(0)}deg"><div><b>${done}</b><span>из ${total}</span></div></div>
      <div><b class="ach-overview-title">${done === total ? 'Все вершины покорены!' : done >= total / 2 ? 'Половина пути пройдена' : 'Путь стража только начинается'}</b><p>${done === total ? 'Вы собрали полную коллекцию достижений. Это легендарный результат.' : 'Сражайтесь, собирайте артефакты, побеждайте боссов и перерождайтесь — каждое достижение приближает вас к полной коллекции.'}</p></div>
    </div>
    <div class="achievement-list">${cards}</div>`;
}

function prestigeMarkup() {
  const gain = C.prestigeGain(state);
  const can = gain > 0 && !state.raid;
  const souls = state.souls || 0;
  return `
    ${subpageHead({ eyebrow: 'Алтарь перерождения', title: 'Реинкарнация', lead: 'Завершите жизнь стража, чтобы получить осколки душ. Каждый осколок навсегда усиливает весь урон на 3% и золото на 1,5%.' })}
    <div class="altar-card">
      <div class="altar-halo" aria-hidden="true"></div>
      <div class="altar-sigil">${brandMark()}</div>
      <div class="altar-copy">
        <div class="eyebrow">Вечная сила</div>
        <div class="altar-souls"><b>${C.fmt(souls)}</b><span>${plural(souls, 'осколок души', 'осколка души', 'осколков душ')}</span></div>
        <div class="altar-bonuses">
          <div><span>${svg('swords')} Весь урон</span><b>+${(souls * 3).toFixed(0)}%</b></div>
          <div><span>${svg('coin')} Золото</span><b>+${(souls * 1.5).toFixed(1).replace('.0', '')}%</b></div>
        </div>
      </div>
    </div>
    <div class="prestige-panel">
      <div class="prestige-panel-head"><div><div class="eyebrow">Новая жизнь</div><h2>${gain > 0 ? 'Алтарь готов' : 'Алтарь ждёт вас'}</h2></div><div class="prestige-gain"><b>+${gain}</b><span>${plural(gain, 'осколок', 'осколка', 'осколков')}</span></div></div>
      <div class="prestige-progress"><div class="prestige-progress-label"><span>Рубеж за текущий цикл</span><b>${state.runMaxStage} / ${D.BALANCE.prestigeStage}</b></div><div class="prestige-bar"><i style="width:${clamp(state.runMaxStage / D.BALANCE.prestigeStage, 0, 1) * 100}%"></i></div></div>
      <p class="prestige-explain">${gain > 0 ? 'Вы можете переродиться прямо сейчас. Чем дальше вы продвинулись за текущий цикл, тем больше осколков получите.' : `Достигните ${D.BALANCE.prestigeStage}-го рубежа за текущий цикл, чтобы открыть перерождение.`}</p>
      <div class="prestige-columns">
        <div class="prestige-col reset"><b>${svg('refresh')} Сбросится</b><ul><li>Золото</li><li>Текущий рубеж</li><li>Улучшения кузницы</li><li>Уровни героев (до 1)</li></ul></div>
        <div class="prestige-col keep"><b>${svg('shield')} Останется</b><ul><li>Все герои и артефакты</li><li>Таланты и кристаллы</li><li>Трофеи, боссы, достижения</li><li>Осколки душ</li></ul></div>
      </div>
      <button type="button" class="btn btn-danger-gold btn-wide prestige-btn ${can ? '' : 'is-unaffordable'}" data-action="request-prestige">${svg('phoenix')} ${gain > 0 ? 'Переродиться' : `Нужен ${D.BALANCE.prestigeStage}-й рубеж`}</button>
      ${state.raid ? `<p class="prestige-note">${svg('info')} Сейчас идёт рейд — завершите или покиньте его, чтобы войти в Алтарь.</p>` : ''}
    </div>
    <div class="prestige-meta">
      <div><span>Перерождений</span><b>${state.prestige}</b></div>
      <div><span>Лучший рубеж за всё время</span><b>${state.maxStage}</b></div>
      <div><span>Осколков всего</span><b>${C.fmt(souls)}</b></div>
    </div>`;
}

function dailyMarkup() {
  const now = Date.now();
  const info = C.getDailyInfo(state, now);
  const base = 200 + state.maxStage * 95;
  const cells = D.DAILY_REWARDS.map(r => {
    const past = r.day < info.day;
    const current = r.day === info.day;
    const claimed = current && info.claimedToday;
    const cls = `${past ? 'is-past' : ''} ${current ? 'is-today' : ''} ${claimed ? 'is-claimed' : ''} ${r.day === 7 ? 'is-final' : ''}`;
    const gold = Math.ceil(base * (1 + 0.2 * state.prestige) * r.goldMult);
    const status = claimed ? 'Получено сегодня' : current ? (info.canClaim ? 'Доступно сейчас' : 'Сегодня') : past ? 'Получено' : 'Впереди';
    return `<div class="daily-cell ${cls}">
      <div class="daily-cell-head"><span>День ${r.day}</span>${claimed || past ? `<i class="daily-check">${svg('check')}</i>` : ''}</div>
      <div class="daily-cell-icon">${svg(r.icon)}</div>
      <b class="daily-cell-title">${esc(r.title)}</b>
      <div class="daily-cell-rewards"><span>${svg('coin')} ${C.fmt(gold)}</span><span>${svg('gem')} ${r.crystals}</span></div>
      <small>${status}</small>
    </div>`;
  }).join('');
  const streak = state.dailyStreak || 0;
  const buttonLabel = info.canClaim ? `${svg('gift')} Забрать дар дня` : `${svg('check')} Получено · следующий через ${C.fmtTime(info.msToMidnight)}`;
  return `
    ${subpageHead({ eyebrow: 'Ежедневный дар', title: 'Награды дня', lead: 'Заходите каждый день, чтобы получать золото и кристаллы. Семь дней подряд — и цикл начнётся заново с ещё более щедрыми дарами.' })}
    <div class="daily-hero">
      <div class="daily-streak-orb">${svg('flame')}<b>${streak}</b></div>
      <div class="daily-hero-copy"><span>Серия входов</span><b>${streak} ${dayWord(streak)}</b><small>${info.claimedToday ? `Сегодняшний дар получен. Следующий — через ${C.fmtTime(info.msToMidnight)}.` : info.day === 1 && streak > 0 ? 'Новая неделя начинается с первого дня.' : `Сегодняшняя награда: день ${info.day}.`}</small></div>
    </div>
    <div class="daily-grid">${cells}</div>
    <button type="button" class="btn btn-gold btn-wide daily-claim ${info.canClaim ? '' : 'is-claimed'}" data-action="claim-daily">${buttonLabel}</button>
    <p class="daily-footnote">${svg('info')} День засчитывается по местному времени устройства. Если пропустить день, серия начнётся заново. Награда за день 7 — самая ценная.</p>`;
}

function settingsMarkup() {
  const sound = !!state.flags.sound;
  const haptics = state.flags.haptics !== false;
  const sw = (label, on, action) => `<button type="button" class="switch ${on ? 'is-on' : ''}" role="switch" aria-checked="${on}" aria-label="${label}" data-action="${action}"><i></i></button>`;
  return `
    ${subpageHead({ eyebrow: 'Настройки', title: 'Игра и сохранение', lead: 'Управляйте звуком, резервными копиями и установкой на главный экран.' })}
    <div class="settings-group">
      <h2 class="settings-title">Отклик</h2>
      <div class="setting-row"><span class="setting-icon">${svg(sound ? 'volume' : 'mute')}</span><div class="setting-copy"><b>Звук</b><small>Короткие синтезированные эффекты боя и покупок</small></div>${sw('Звук', sound, 'toggle-sound')}</div>
      <div class="setting-row"><span class="setting-icon">${svg('vibrate')}</span><div class="setting-copy"><b>Вибрация</b><small>Тактильный отклик на убийства, криты и способности (если поддерживается)</small></div>${sw('Вибрация', haptics, 'toggle-haptics')}</div>
    </div>
    <div class="settings-group">
      <h2 class="settings-title">Сохранение</h2>
      <p class="settings-text">Прогресс хранится локально в этом браузере и сохраняется автоматически: после важных действий и каждые несколько секунд. Автосохранение работает и без интернета.</p>
      <div class="settings-actions">
        <button type="button" class="btn btn-secondary" data-action="export-save">${svg('download')} Скачать копию</button>
        <button type="button" class="btn btn-secondary" data-action="import-save">${svg('upload')} Загрузить из файла</button>
      </div>
      <input type="file" id="importFile" accept=".json,application/json" hidden>
      <button type="button" class="btn btn-danger btn-wide" data-action="reset-save">${svg('trash')} Сбросить весь прогресс</button>
      <p class="settings-hint">${svg('save')} Резервная копия — это JSON-файл. Она понадобится, если вы очистите данные браузера, смените устройство или адрес сайта. На iPhone прогресс Safari и приложения с экрана «Домой» может храниться отдельно — перенесите копию через файл.</p>
    </div>
    <div class="settings-group">
      <h2 class="settings-title">Установка на iPhone</h2>
      <ol class="install-steps">
        <li><span>1</span><div><b>Откройте игру в Safari</b><small>Адрес должен начинаться с https:// — например, ссылка GitHub Pages или Netlify.</small></div></li>
        <li><span>2</span><div><b>Нажмите «Поделиться»</b><small>Квадрат со стрелкой вверх на нижней панели Safari.</small></div></li>
        <li><span>3</span><div><b>Выберите «На экран „Домой“»</b><small>Затем нажмите «Добавить». Значок появится среди приложений.</small></div></li>
      </ol>
      <div class="sw-status" id="swBox">${svg('wifiOff')}<span>Офлайн-режим: <b id="swStatus">проверяем…</b></span></div>
    </div>
    <div class="settings-group">
      <button type="button" class="btn btn-ghost btn-wide" data-action="open-guide">${svg('book')} Как играть</button>
      <div class="about-line"><b>Dota Clicker</b><span>Версия 1.0.0 · Хроники Бесконечной Битвы</span></div>
      <p class="disclaimer">Неофициальный фанатский проект. Не связан с Valve Corporation и не использует её графику или звуки. Все иллюстрации и тексты созданы для этой игры.</p>
    </div>`;
}

function updateSwStatus() {
  const el = document.getElementById('swStatus');
  const box = document.getElementById('swBox');
  if (!el) return;
  let text;
  if (!('serviceWorker' in navigator)) text = 'не поддерживается браузером';
  else if (!(location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) text = 'нужен HTTPS или localhost';
  else if (rt.swReady) text = 'готов — игра работает без сети';
  else text = 'подготовка…';
  el.textContent = text;
  box?.classList.toggle('is-ready', rt.swReady);
}

// ───────────────────────────── Действия пользователя ─────────────────────────────
function save() {
  if (!state) return;
  try {
    // __dcAwayHold выставляется только отладочным simulateAway: так тест может проверить оффлайн-возврат.
    state.lastSeen = (window.__dcAwayHold && Number.isFinite(window.__dcAwayAt)) ? window.__dcAwayAt : Date.now();
    localStorage.setItem(D.SAVE_KEY, JSON.stringify(state));
    rt.lastSaveAt = Date.now();
  } catch (err) {
    if (!rt.saveWarned) {
      rt.saveWarned = true;
      toast('Не удалось сохранить прогресс: браузер запретил локальное хранилище или оно переполнено.', 'error', 'alert');
    }
  }
}

function handleAction(action, el) {
  const now = Date.now();
  switch (action) {
    case 'nav': navigate(el.dataset.view || 'battle'); break;
    case 'go-more': navigate('more'); break;
    case 'open-guide': openGuide(); break;
    case 'select-branch': {
      ui.talentBranch = el.dataset.branch || 'war';
      renderCurrentView({ preserveScroll: true });
      break;
    }
    case 'set-buy-amount': {
      ui.buyAmount = Number(el.dataset.amount) === 10 ? 10 : 1;
      renderCurrentView({ preserveScroll: true });
      break;
    }
    case 'buy-upgrade': {
      const u = D.UPGRADE_MAP[el.dataset.id];
      if (!u) return;
      const res = C.buyUpgrade(state, el.dataset.id, ui.buyAmount);
      if (!res.ok) { actionError(res.message); return; }
      playSfx('buy'); haptic(6); save();
      renderCurrentView({ preserveScroll: true });
      break;
    }
    case 'buy-hero': {
      const res = C.buyHero(state, el.dataset.id, now);
      if (!res.ok) { actionError(res.message); return; }
      playSfx('buy'); haptic(12); handleAchievements(res.newAchievements); save();
      renderCurrentView({ preserveScroll: true });
      toast(`${res.name} присоединился к отряду!`, 'success', 'helmet', 'Новый герой');
      break;
    }
    case 'upgrade-hero': {
      const res = C.upgradeHero(state, el.dataset.id, ui.buyAmount);
      if (!res.ok) { actionError(res.message); return; }
      playSfx('buy'); haptic(6); save();
      renderCurrentView({ preserveScroll: true });
      break;
    }
    case 'buy-item': {
      const res = C.buyItem(state, el.dataset.id, el.dataset.currency || null, now);
      if (!res.ok) { actionError(res.message); return; }
      playSfx('buy'); haptic(12); handleAchievements(res.newAchievements); save();
      renderCurrentView({ preserveScroll: true });
      toast(`${res.name} добавлен в коллекцию!`, 'success', 'gem', 'Новый артефакт');
      break;
    }
    case 'upgrade-item': {
      const res = C.upgradeItem(state, el.dataset.id);
      if (!res.ok) { actionError(res.message); return; }
      playSfx('buy'); haptic(7); save();
      renderCurrentView({ preserveScroll: true });
      break;
    }
    case 'open-loot': {
      const count = Number(el.dataset.count) === 10 ? 10 : 1;
      const res = C.drawLoot(state, count, now, Math.random);
      if (!res.ok) { actionError(res.message); return; }
      playSfx('chest'); haptic([10, 30, 10]); handleAchievements(res.newAchievements); save();
      renderCurrentView({ preserveScroll: true });
      openLootModal(res);
      break;
    }
    case 'learn-talent': {
      const res = C.learnTalent(state, el.dataset.id);
      if (!res.ok) { actionError(res.message, 'info'); return; }
      playSfx('buy'); haptic(8); save();
      renderCurrentView({ preserveScroll: true });
      break;
    }
    case 'reset-talents': {
      const spent = C.countSpentTalents(state);
      if (spent <= 0) { actionError('Нет изученных талантов для сброса.', 'info'); return; }
      if (state.crystals < D.BALANCE.talentResetCost) { actionError(`Для сброса нужно ${D.BALANCE.talentResetCost} кристаллов. Не хватает ${C.fmt(D.BALANCE.talentResetCost - state.crystals)}.`); return; }
      openConfirm({
        overline: 'Таланты', title: 'Сбросить дерево талантов?',
        html: `<p>Все изученные ранги будут возвращены в очки талантов. За сброс спишется <b>${D.BALANCE.talentResetCost} ${svg('gem')}</b>.</p><p class="confirm-detail">Сейчас изучено рангов: <b>${spent}</b>. После сброса у вас будет <b>${state.talentPoints + spent}</b> ${plural(state.talentPoints + spent, 'свободное очко', 'свободных очка', 'свободных очков')}.</p>`,
        confirmLabel: 'Сбросить таланты', kind: 'btn-gold',
        onConfirm: () => {
          const res = C.resetTalents(state);
          if (!res.ok) { actionError(res.message); return; }
          playSfx('coin'); save(); renderCurrentView({ preserveScroll: true });
          toast(`Таланты сброшены. Возвращено очков: ${res.refunded}.`, 'success', 'refresh');
        },
      });
      break;
    }
    case 'start-boss': {
      const res = C.startBoss(state, el.dataset.id, now);
      if (!res.ok) { actionError(res.message, 'info'); return; }
      playSfx('ability'); haptic(20); save(); navigate('battle');
      announceBanner(`Рейд: ${res.raid.name}`, res.raid.accent || '#ffd36e');
      break;
    }
    case 'start-roshan': {
      const res = C.startRoshan(state, now);
      if (!res.ok) { actionError(res.message, 'info'); return; }
      playSfx('ability'); haptic(20); save(); navigate('battle');
      announceBanner('Охота на Рошана началась!', D.ROSHAN.accent);
      break;
    }
    case 'retreat-raid': {
      if (!state.raid) { actionError('Сейчас нет активного рейда.', 'info'); return; }
      openConfirm({
        overline: 'Рейд', title: 'Отступить из рейда?',
        html: `<p>Бой с <b>${esc(state.raid.name)}</b> будет прерван. Нанесённый урон и оставшееся время не сохранятся, награда не достанется.</p>`,
        confirmLabel: 'Покинуть рейд', cancelLabel: 'Остаться в бою', kind: 'btn-danger',
        onConfirm: () => {
          const res = C.retreatRaid(state);
          if (!res.ok) { actionError(res.message); return; }
          save(); syncBattleTarget(false); updateBattleLive(Date.now(), {}); updateHeader();
          toast('Вы отступили. Рейд можно начать снова, когда отряд будет готов.', 'info', 'shield');
        },
      });
      break;
    }
    case 'ability': onAbilityClick(el.dataset.key); break;
    case 'claim-daily': {
      const res = C.claimDaily(state, now);
      if (!res.ok) { actionError(res.message, 'info'); return; }
      playSfx('coin'); haptic(14); handleAchievements(res.newAchievements); save();
      renderCurrentView({ preserveScroll: true });
      toast(`День ${res.day}: +${C.fmt(res.gold)} золота и +${res.crystals} ${plural(res.crystals, 'кристалл', 'кристалла', 'кристаллов')}.`, 'success', 'gift', 'Дар получен');
      break;
    }
    case 'request-prestige': {
      if (state.raid) { actionError('Сначала завершите или покиньте рейд.'); return; }
      const gain = C.prestigeGain(state);
      if (gain <= 0) { actionError(`Перерождение откроется на ${D.BALANCE.prestigeStage}-м рубеже за текущий цикл. Достигнут ${state.runMaxStage}-й.`); return; }
      openConfirm({
        overline: 'Алтарь перерождения', title: 'Начать новую жизнь?',
        html: `<p>Вы получите <b>+${gain} ${plural(gain, 'осколок души', 'осколка души', 'осколков душ')}</b>. Весь урон навсегда вырастет на <b>+${gain * 3}%</b>, а золото — на <b>+${(gain * 1.5).toFixed(1).replace('.0', '')}%</b>.</p>
          <div class="confirm-columns"><div><b>${svg('refresh')} Сбросится</b><span>Золото, рубеж, улучшения и уровни героев (до 1).</span></div><div><b>${svg('shield')} Останется</b><span>Герои, артефакты, таланты, кристаллы, боссы, достижения и осколки.</span></div></div>`,
        confirmLabel: 'Переродиться', kind: 'btn-gold',
        onConfirm: () => {
          const res = C.doPrestige(state, now);
          if (!res.ok) { actionError(res.message); return; }
          playSfx('victory'); haptic([20, 45, 30]);
          handleAchievements(res.newAchievements);
          rt.battleKey = ''; rt.bgZone = '';
          save(); renderCurrentView({ preserveScroll: false });
          openPrestigeResult(res);
        },
      });
      break;
    }
    case 'toggle-sound': {
      state.flags.sound = !state.flags.sound; save();
      if (state.flags.sound) { ensureAudio(); playSfx('buy'); }
      renderCurrentView({ preserveScroll: true });
      break;
    }
    case 'toggle-haptics': {
      state.flags.haptics = state.flags.haptics === false; save();
      if (state.flags.haptics) haptic(14);
      renderCurrentView({ preserveScroll: true });
      break;
    }
    case 'export-save': exportSave(); break;
    case 'import-save': {
      const input = document.getElementById('importFile');
      if (input) input.click();
      break;
    }
    case 'reset-save': {
      openConfirm({
        overline: 'Настройки', title: 'Сбросить весь прогресс?',
        html: `<p>Будут удалены <b>все</b> золото, герои, артефакты, таланты, достижения, рекорды и настройки. Отменить это действие нельзя.</p><p class="confirm-detail">Если не хотите потерять прогресс, сначала скачайте резервную копию.</p>`,
        confirmLabel: 'Сбросить навсегда', cancelLabel: 'Отмена', kind: 'btn-danger',
        onConfirm: resetGame,
      });
      break;
    }
    default: break;
  }
}

function resetGame() {
  state = C.createNewState(Date.now());
  rt.battleKey = ''; rt.bgZone = ''; rt.eventKey = null; rt.goldRushKey = null; rt.dpsAccum = 0;
  ui.buyAmount = 1; ui.talentBranch = 'war';
  stopHold();
  save();
  ui.view = 'battle';
  dom.app.dataset.screen = 'battle';
  renderCurrentView({ preserveScroll: false });
  updateHeader();
  toast('Прогресс сброшен. Новая история начинается с первого рубежа.', 'success', 'refresh');
}

function exportSave() {
  try {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dota-clicker-save-${C.dateKeyLocal(Date.now())}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Файл сохранения скачан. Храните его в надёжном месте.', 'success', 'download');
  } catch { actionError('Не удалось скачать файл сохранения.'); }
}

function handleImportFile(file) {
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { actionError('Файл слишком большой для сохранения.'); return; }
  const reader = new FileReader();
  reader.onload = () => {
    let raw;
    try { raw = JSON.parse(String(reader.result)); }
    catch { actionError('Файл повреждён: это не JSON.'); return; }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !(raw.version || raw.stage || raw.gold !== undefined || raw.heroes)) {
      actionError('Это не похоже на сохранение Dota Clicker.'); return;
    }
    let next;
    try { next = C.normalizeState(raw, Date.now()); }
    catch { actionError('Не удалось прочитать сохранение.'); return; }
    openConfirm({
      overline: 'Загрузка сохранения', title: 'Заменить текущий прогресс?',
      html: `<p>Файл содержит: <b>рубеж ${next.stage}</b>, <b>${C.fmt(next.gold)} золота</b>, уровень ${next.level}, героев: ${C.countOwnedHeroes(next)}, артефактов: ${C.countOwnedItems(next)}.</p><p class="confirm-detail">Текущее сохранение будет заменено. Это действие нельзя отменить.</p>`,
      confirmLabel: 'Загрузить', kind: 'btn-gold',
      onConfirm: () => {
        state = next;
        state.lastSeen = Date.now(); state.lastTick = Date.now();
        rt.battleKey = ''; rt.bgZone = ''; rt.eventKey = null; rt.goldRushKey = null;
        ui.view = 'battle'; dom.app.dataset.screen = 'battle';
        stopHold(); save(); renderCurrentView({ preserveScroll: false });
        toast('Сохранение загружено! Добро пожаловать обратно.', 'success', 'upload');
      },
    });
  };
  reader.onerror = () => actionError('Не удалось прочитать файл.');
  reader.readAsText(file);
}

// ───────────────────────────── Служба PWA и жизненный цикл ─────────────────────────────
async function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  if (!(location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) return;
  try {
    await navigator.serviceWorker.register('./service-worker.js', { scope: './' });
    await navigator.serviceWorker.ready;
    rt.swReady = true;
    updateSwStatus();
  } catch (err) {
    rt.swReady = false;
    updateSwStatus();
    console.warn('Service worker не зарегистрирован:', err);
  }
}

function onVisibilityChange() {
  if (!state) return;
  const now = Date.now();
  if (document.hidden) { stopHold(); save(); return; }
  const away = now - (state.lastSeen || now);
  if (away >= D.BALANCE.offlineMinMs) {
    const sum = C.applyOffline(state, now, Math.random);
    rt.battleKey = ''; rt.bgZone = '';
    renderCurrentView({ preserveScroll: ui.view !== 'battle' });
    updateHeader();
    if (sum && (sum.kills > 0 || sum.gold > 0 || sum.crystals > 0 || sum.raidExpired || sum.newAchievements.length)) openOfflineModal(sum);
    save();
  } else {
    const res = C.tick(state, now, Math.random);
    handleTickResult(res, now);
    state.lastSeen = now;
    if (ui.view === 'battle') { syncBattleTarget(false); updateBattleLive(now, res); }
    updateHeader();
  }
}

function frame() {
  requestAnimationFrame(frame);
  if (!rt.booted || document.hidden || !state) return;
  if (!dom.modalLayer.hidden) return;
  const now = Date.now();
  const res = C.tick(state, now, Math.random);
  if (res.kills.length || res.raidResult || res.raidFailed || res.expiredEvent || res.newAchievements.length) {
    handleTickResult(res, now);
  }
  if (ui.view === 'battle') {
    if (res.kills.length || res.raidResult || res.raidFailed) syncBattleTarget(false);
    updateBattleLive(now, res);
  }
  if (now - rt.lastHeaderAt > 120) { rt.lastHeaderAt = now; updateHeader(); }
  if (now - rt.lastAffordAt > 400) { rt.lastAffordAt = now; updateAffordability(); }
  if (now - rt.lastSaveAt > 8000) save();
}

function onGlobalKeydown(e) {
  if (!dom.modalLayer.hidden) {
    if (e.key === 'Escape' && ui.modalDismissible) { e.preventDefault(); dismissModalWithCallback(); }
    return;
  }
  if (ui.view !== 'battle') return;
  if (document.activeElement && document.activeElement.id === 'enemyZone' && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault(); doAttack({}); return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const key = String(e.key || '').toLowerCase();
  if (['q', 'w', 'e', 'r'].includes(key)) { e.preventDefault(); onAbilityClick(key); }
}

function bindEvents() {
  dom.app.addEventListener('click', e => {
    const el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    handleAction(el.dataset.action, el);
  });
  dom.modalLayer.addEventListener('click', e => {
    const closeEl = e.target.closest ? e.target.closest('[data-modal-close]') : null;
    if (closeEl) {
      if (!ui.modalDismissible) return;
      dismissModalWithCallback();
      return;
    }
    const actEl = e.target.closest ? e.target.closest('[data-modal-action]') : null;
    if (!actEl) return;
    const action = ui.modalActions[Number(actEl.dataset.modalAction)];
    if (!action) return;
    const shouldClose = action.closeOnClick !== false;
    if (shouldClose) closeModal();
    try { action.onClick?.(); } catch (err) { console.error(err); }
  });
  dom.view.addEventListener('pointerdown', onViewPointerDown, { passive: false });
  // Некоторые декоративные слои шире арены. Не даём фокусу кнопки прокрутить скрытый контейнер на старых Safari.
  dom.app.addEventListener('focusin', () => {
    const arena = document.getElementById('arena');
    if (arena) { arena.scrollLeft = 0; arena.scrollTop = 0; }
    const battle = document.getElementById('battleView');
    if (battle) { battle.scrollLeft = 0; battle.scrollTop = 0; }
  });
  window.addEventListener('pointerup', onWindowPointerUp);
  window.addEventListener('pointercancel', onWindowPointerUp);
  window.addEventListener('blur', stopHold);
  window.addEventListener('pagehide', () => { stopHold(); save(); });
  window.addEventListener('beforeunload', () => { save(); });
  document.addEventListener('visibilitychange', onVisibilityChange);
  document.addEventListener('keydown', onGlobalKeydown);
  document.addEventListener('change', e => {
    const target = e.target;
    if (target && target.id === 'importFile') {
      const file = target.files && target.files[0];
      target.value = '';
      if (file) handleImportFile(file);
    }
  });
  window.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('#enemyZone')) e.preventDefault(); });
}

// ───────────────────────────── Отладочный мост для автотестов (?debug=1) ─────────────────────────────
function setupDebug() {
  if (!new URLSearchParams(location.search).has('debug')) return;
  const writeSaveRaw = () => { try { localStorage.setItem(D.SAVE_KEY, JSON.stringify(state)); } catch { /* ignore */ } };
  const refresh = () => {
    rt.battleKey = ''; rt.bgZone = '';
    renderCurrentView({ preserveScroll: ui.view !== 'battle' });
    updateHeader();
  };
  window.__DOTA_DEBUG__ = {
    getState: () => JSON.parse(JSON.stringify(state)),
    grant: ({ gold = 0, crystals = 0, souls = 0, talentPoints = 0 } = {}) => {
      state.gold += Number(gold) || 0; state.crystals += Number(crystals) || 0;
      state.souls += Number(souls) || 0; state.talentPoints += Number(talentPoints) || 0;
      const ach = C.checkAchievements(state, Date.now());
      save(); refresh(); handleAchievements(ach); return { gold: state.gold, crystals: state.crystals };
    },
    setGold: n => { state.gold = Math.max(0, Number(n) || 0); save(); refresh(); },
    setCrystals: n => { state.crystals = Math.max(0, Number(n) || 0); save(); refresh(); },
    setStage: n => {
      const s = Math.max(1, Math.min(500, Math.trunc(Number(n) || 1)));
      state.stage = s; state.maxStage = Math.max(state.maxStage, s); state.runMaxStage = Math.max(state.runMaxStage, s);
      state.enemy = C.makeEnemy(s); state.raid = null; state.combo = 0; C.ensureUnlocks(state);
      const ach = C.checkAchievements(state, Date.now());
      save(); refresh(); handleAchievements(ach);
    },
    spawnEvent: id => { const r = C.triggerRandomEvent(state, Date.now(), Math.random, id); if (r) announceEvent(r); if (r?.type === 'timed') { rt.eventKey = null; } save(); return r; },
    attack: () => doAttack({ x: (dom.enemyZone?.clientWidth || 300) * 0.5, y: (dom.enemyZone?.clientHeight || 300) * 0.45 }),
    forceHit: (fraction = 0.5) => {
      const target = state.raid || state.enemy; if (!target) return false;
      target.hp = Math.max(1, target.hp - target.maxHp * clamp(Number(fraction) || 0.5, 0, 1));
      updateBattleLive(Date.now(), {}); return target.hp;
    },
    winRaid: () => { if (state.raid) state.raid.hp = 1; return !!state.raid; },
    addItem: (id, level = 1) => { if (D.ITEM_MAP[id]) state.items[id] = clamp(Math.trunc(Number(level) || 1), 1, D.BALANCE.itemMaxLevel); C.checkAchievements(state, Date.now()); save(); refresh(); },
    addHero: (id, level = 1) => { if (D.HERO_MAP[id]) state.heroes[id] = Math.max(1, Math.trunc(Number(level) || 1)); C.checkAchievements(state, Date.now()); save(); refresh(); },
    addTalent: (id, rank = 1) => { if (D.TALENT_MAP[id]) state.talents[id] = clamp(Math.trunc(Number(rank) || 1), 1, D.TALENT_MAP[id].max); const ach = C.checkAchievements(state, Date.now()); save(); refresh(); handleAchievements(ach); },
    simulateAway: ms => {
      const away = Date.now() - Math.max(0, Number(ms) || 0);
      state.lastSeen = away; state.lastTick = Date.now();
      // Только для теста: pagehide- и visibilitychange-сохранения не должны затирать «состаренное» время.
      window.__dcAwayAt = away; window.__dcAwayHold = true;
      writeSaveRaw();
      return away;
    },
    setLastDailyDate: key => { state.lastDailyDate = String(key || ''); writeSaveRaw(); refresh(); },
    setDailyStreak: n => { state.dailyStreak = clamp(Math.trunc(Number(n) || 0), 0, 7); state.bestDailyStreak = Math.max(state.bestDailyStreak, state.dailyStreak); writeSaveRaw(); refresh(); },
    clearRaid: () => { state.raid = null; save(); refresh(); },
    refresh,
    // Прямой вызов тика для проверки таймеров без ожидания реального времени.
    tickNow: (advanceMs = 0) => {
      const now = Date.now() + Math.max(0, Number(advanceMs) || 0);
      const res = C.tick(state, now, Math.random);
      state.lastTick = Date.now();
      handleTickResult(res, now);
      if (ui.view === 'battle') { syncBattleTarget(false); updateBattleLive(now, res); }
      updateHeader(); return res;
    },
    finishRaidNow: () => {
      if (!state.raid) return null;
      const now = Date.now();
      state.raid.hp = 0;
      // Следующий кадр автоурона зафиксирует победу; для детерминированного теста вызываем тик с ненулевым dt.
      state.lastTick = now - 1000;
      const res = C.tick(state, now, Math.random);
      handleTickResult(res, now);
      if (ui.view === 'battle') { syncBattleTarget(false); updateBattleLive(now, res); }
      updateHeader(); save(); return res;
    },
  };
}

// ───────────────────────────── Запуск ─────────────────────────────
async function init() {
  const now = Date.now();
  let loaded = null, fresh = false, offlineSum = null;
  try {
    const raw = localStorage.getItem(D.SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) loaded = C.normalizeState(parsed, now);
    }
  } catch (err) {
    console.warn('Не удалось загрузить сохранение, создаём новое:', err);
    loaded = null;
  }
  if (loaded) {
    state = loaded;
    offlineSum = C.applyOffline(state, now, Math.random);
  } else {
    state = C.createNewState(now);
    fresh = true;
  }
  state.lastSeen = now;
  state.lastTick = now;
  ui.view = 'battle';
  renderTopbar();
  renderNav();
  bindEvents();
  renderCurrentView({ preserveScroll: false });
  rt.booted = true;
  requestAnimationFrame(frame);
  registerSW();
  save();
  setupDebug();
  if (fresh) {
    setTimeout(() => { if (ui.view === 'battle' && dom.modalLayer.hidden) openGuide(); }, 380);
  } else if (offlineSum && (offlineSum.kills > 0 || offlineSum.gold > 0 || offlineSum.crystals > 0 || offlineSum.raidExpired || offlineSum.newAchievements.length)) {
    setTimeout(() => { if (dom.modalLayer.hidden) openOfflineModal(offlineSum); }, 360);
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();
