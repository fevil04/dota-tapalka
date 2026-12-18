// Dota Clicker — игровое ядро. Чистые функции без DOM: их можно запускать в браузере и в Node.js.
import {
  BALANCE, ZONES, HEROES, HERO_MAP, UPGRADES, UPGRADE_MAP, TALENTS, TALENT_MAP, ITEMS, ITEM_MAP,
  RARITIES, RARITY_ORDER, LOOT_WEIGHTS, BOSSES, BOSS_MAP, ROSHAN, ACHIEVEMENTS, DAILY_REWARDS, EVENTS,
  ABILITIES, SAVE_VERSION, MOD_LABELS,
} from './data.js';

// ───────────────────────────── Числа и время ─────────────────────────────
const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

export function fmt(value, digits) {
  if (!Number.isFinite(value)) return '—';
  const neg = value < 0;
  let n = Math.abs(value);
  if (n < 1000) {
    const d = digits ?? (Number.isInteger(n) ? 0 : (n < 10 ? 1 : 0));
    const text = n.toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: d }).replace(/\u00A0/g, ' ');
    return (neg ? '−' : '') + text;
  }
  let tier = -1;
  while (n >= 1000 && tier < SUFFIXES.length - 1) { n /= 1000; tier++; }
  const d = digits ?? (n >= 100 ? 0 : n >= 10 ? 1 : 2);
  let text = n.toFixed(d);
  if (text.includes('.')) text = text.replace(/\.?0+$/, '');
  if (parseFloat(text) >= 1000 && tier < SUFFIXES.length - 1) { text = (parseFloat(text) / 1000).toFixed(1).replace(/\.0$/, ''); tier++; }
  return (neg ? '−' : '') + text + SUFFIXES[tier + 1];
}

export function pct(value, digits = 0) {
  return (value * 100).toFixed(digits).replace(/\.0+$/, '') + '%';
}

export function fmtTime(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '0 сек';
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h} ч ${m} мин`;
  if (m > 0) return `${m} мин ${s} с`;
  return `${s} сек`;
}

export function fmtClock(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function safeInt(value, fallback = 0, min = -Infinity, max = Infinity) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

function safeNum(value, fallback = 0, min = -Infinity, max = Infinity) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function plainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

export function dateKeyLocal(input = Date.now()) {
  const d = input instanceof Date ? input : new Date(input);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function dayDistance(fromKey, now) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fromKey || '');
  if (!m) return -99999;
  const n = now instanceof Date ? now : new Date(now);
  const a = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const b = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
  return Math.round((b - a) / 86400000);
}

// ───────────────────────────── Формулы прогресса ─────────────────────────────
export function xpForLevel(level) {
  return Math.ceil(55 * Math.pow(1.22, Math.max(0, level - 1)) + 15 * level);
}

export function heroDpsAt(hero, level) {
  return hero.baseDps * Math.pow(BALANCE.heroDpsGrowth, Math.max(0, level - 1));
}

export function heroUpgradeCost(hero, level) {
  return Math.ceil(hero.costBase * Math.pow(BALANCE.heroCostGrowth, Math.max(0, level - 1)));
}

export function upgradeCost(upgrade, level) {
  return Math.ceil(upgrade.baseCost * Math.pow(upgrade.growth, Math.max(0, level)));
}

export function upgradeCostById(id, level) {
  const u = UPGRADE_MAP[id];
  return u ? upgradeCost(u, level) : Infinity;
}

export function upgradeCostMany(id, level, count) {
  const u = UPGRADE_MAP[id];
  if (!u) return Infinity;
  const n = Math.max(0, Math.min(count, u.max - level));
  let total = 0;
  for (let i = 0; i < n; i++) total += upgradeCost(u, level + i);
  return total;
}

export function itemScale(level) {
  return 1 + BALANCE.itemLevelScale * Math.max(0, (level || 1) - 1);
}

export function itemUpgradeCost(item, level) {
  return Math.ceil(item.upgradeBase * Math.pow(1.3, Math.max(0, level - 1)));
}

export function itemModsText(item, level = 1) {
  if (!item) return '';
  const parts = [];
  for (const [key, raw] of Object.entries(item.mods)) {
    const value = raw * itemScale(level);
    if (key === 'ultDurationMs') parts.push(`+${(value / 1000).toFixed(1).replace('.0', '')} с к ультимейту`);
    else if (key === 'critMult') parts.push(`+${value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')}× к силе крита`);
    else {
      const text = `${(value * 100).toFixed(1).replace(/\.0$/, '')}%`;
      const phrases = {
        tapPct: `+${text} к урону от атак`,
        dpsPct: `+${text} к DPS героев`,
        allPct: `+${text} ко всему урону`,
        goldPct: `+${text} к получаемому золоту`,
        crystalPct: `+${text} к получаемым кристаллам`,
        cooldownPct: `+${text} к скорости перезарядки`,
        abilityPct: `+${text} к урону способностей`,
        bossPct: `+${text} к урону по боссам`,
        ultPowerPct: `+${text} к силе ультимейта`,
        ultChargePct: `+${text} к скорости заряда ультимейта`,
        critChance: `+${text} к шансу критического удара`,
      };
      parts.push(phrases[key] || `+${text} к параметру «${MOD_LABELS[key] || key}»`);
    }
  }
  return parts.join(', ');
}

export function getZoneInfo(stage) {
  const s = Math.max(1, Math.trunc(stage || 1));
  const tier = Math.floor((s - 1) / 10) + 1;
  const wave = ((s - 1) % 10) + 1;
  const zone = ZONES[(tier - 1) % ZONES.length];
  const cycle = Math.floor((tier - 1) / ZONES.length) + 1;
  return {
    stage: s, tier, wave, zone, cycle,
    name: cycle > 1 ? `${zone.name} · Глубина ${cycle}` : zone.name,
    shortName: zone.name,
    accent: zone.accent,
    isElite: wave === 5,
    isBoss: wave === 10,
    waveLabel: `${wave} / 10`,
  };
}

export function enemyHpAt(stage) {
  const s = Math.max(1, stage);
  const base = 50 * Math.pow(BALANCE.enemyHpGrowth, s - 1) * (1 + BALANCE.enemyHpLinear * (s - 1));
  const wave = ((s - 1) % 10) + 1;
  if (wave === 10) return Math.ceil(base * 5.5);
  if (wave === 5) return Math.ceil(base * 2.4);
  return Math.ceil(base);
}

export function goldAt(stage) {
  const s = Math.max(1, stage);
  const base = 16 * Math.pow(BALANCE.goldGrowth, s - 1) * (1 + BALANCE.goldLinear * (s - 1));
  const wave = ((s - 1) % 10) + 1;
  if (wave === 10) return Math.ceil(base * 6);
  if (wave === 5) return Math.ceil(base * 3);
  return Math.ceil(base);
}

export function xpAt(stage) {
  const s = Math.max(1, stage);
  const base = 10 * Math.pow(BALANCE.xpGrowth, s - 1) * (1 + BALANCE.xpLinear * (s - 1));
  const wave = ((s - 1) % 10) + 1;
  if (wave === 10) return Math.ceil(base * 4);
  if (wave === 5) return Math.ceil(base * 2.2);
  return Math.ceil(base);
}

export function makeEnemy(stage) {
  const s = Math.max(1, Math.trunc(stage || 1));
  const info = getZoneInfo(s);
  const zone = info.zone;
  const idx = (info.wave - 1) % 4;
  let name;
  if (info.isBoss) name = zone.bossName + (info.cycle > 1 ? ` · Глубина ${info.cycle}` : '');
  else if (info.isElite) name = `Элитный ${zone.enemies[idx].toLowerCase()}`;
  else name = zone.enemies[idx];
  if (info.cycle > 1 && !info.isBoss && !info.isElite) name = `${name} · Глубина ${info.cycle}`;
  const maxHp = enemyHpAt(s);
  return {
    stage: s, wave: info.wave, name, kind: zone.enemyArt, art: zone.enemyArt,
    hp: maxHp, maxHp, isElite: info.isElite, isBoss: info.isBoss,
    rewardGold: goldAt(s), rewardXp: xpAt(s),
    zoneId: zone.id, zoneName: info.name, zoneTag: zone.tag, accent: zone.accent,
  };
}

// ───────────────────────────── Состояние и сохранение ─────────────────────────────
export function createNewState(now = Date.now()) {
  const state = {
    version: SAVE_VERSION, createdAt: now, lastSeen: now, lastTick: now,
    gold: 0, crystals: 0, souls: 0, prestige: 0,
    stage: 1, maxStage: 1, runMaxStage: 1, enemy: null,
    level: 1, xp: 0, talentPoints: 0,
    upgrades: Object.fromEntries(UPGRADES.map(u => [u.id, 0])),
    heroes: { jugger: 1 }, items: {}, talents: {}, achievements: {}, bosses: {},
    roshanKills: 0, bestCombo: 0, combo: 0, lastTapAt: 0,
    ultCharge: 0, ultActiveUntil: 0, cooldowns: { q: 0, w: 0, e: 0 },
    abilities: { q: true, w: false, e: false },
    goldRushUntil: 0, synergyUntil: 0,
    activeEvent: null, eventCooldownUntil: 0, raid: null,
    lootPity: 0, lootOpened: 0,
    dailyStreak: 0, bestDailyStreak: 0, lastDailyDate: '',
    stats: {
      kills: 0, crits: 0, totalGold: 0, totalCrystals: 0, bossKills: 0, ultUses: 0,
      itemsFound: 0, offlineTimeMs: 0, highestHit: 0, abilityUses: 0, dailyClaims: 0,
      upgradesBought: 0, playTimeMs: 0,
    },
    flags: { sound: false, haptics: true, tutorialSeen: false },
  };
  state.enemy = makeEnemy(1);
  return state;
}

function sanitizeEnemy(raw, stage) {
  const base = makeEnemy(stage);
  const e = plainObject(raw);
  if (!e.name || !Number.isFinite(Number(e.maxHp)) || Number(e.maxHp) <= 0) return base;
  return {
    ...base,
    name: String(e.name).slice(0, 120),
    hp: safeNum(e.hp, base.maxHp, 0.01, Number(e.maxHp)),
    maxHp: safeNum(e.maxHp, base.maxHp, 1, 1e40),
    isElite: !!e.isElite, isBoss: !!e.isBoss,
    kind: String(e.kind || base.kind), art: String(e.art || base.art),
    rewardGold: safeNum(e.rewardGold, base.rewardGold, 1, 1e40),
    rewardXp: safeNum(e.rewardXp, base.rewardXp, 1, 1e40),
    wave: safeInt(e.wave, base.wave, 1, 10),
  };
}

export function normalizeState(raw, now = Date.now()) {
  const base = createNewState(now);
  const r = plainObject(raw);
  if (Object.keys(r).length === 0) return base;
  const s = base;
  s.version = SAVE_VERSION;
  s.createdAt = safeNum(r.createdAt, now, 0, now + 86400000);
  s.lastSeen = safeNum(r.lastSeen, now, 0, now + 86400000);
  s.lastTick = safeNum(r.lastTick, now, 0, now + 86400000);
  s.gold = safeNum(r.gold, 0, 0, 1e42);
  s.crystals = safeNum(r.crystals, 0, 0, 1e42);
  s.souls = safeNum(r.souls, 0, 0, 1e42);
  s.prestige = safeInt(r.prestige, 0, 0, 1e9);
  s.stage = safeInt(r.stage, 1, 1, 1e9);
  s.maxStage = Math.max(s.stage, safeInt(r.maxStage, s.stage, 1, 1e9));
  s.runMaxStage = Math.min(s.maxStage, Math.max(s.stage, safeInt(r.runMaxStage, s.stage, 1, 1e9)));
  s.level = safeInt(r.level, 1, 1, 1e6);
  s.xp = safeNum(r.xp, 0, 0, 1e42);
  s.talentPoints = safeInt(r.talentPoints, 0, 0, 1e9);
  s.enemy = sanitizeEnemy(r.enemy, s.stage);

  const ru = plainObject(r.upgrades);
  for (const u of UPGRADES) s.upgrades[u.id] = safeInt(ru[u.id], 0, 0, u.max);

  const rh = plainObject(r.heroes);
  s.heroes = {};
  for (const h of HEROES) {
    const lvl = safeInt(rh[h.id], 0, 0, 500);
    if (lvl > 0 || h.id === 'jugger') s.heroes[h.id] = Math.max(1, lvl);
  }

  const ri = plainObject(r.items);
  s.items = {};
  for (const item of ITEMS) {
    const lvl = safeInt(ri[item.id], 0, 0, BALANCE.itemMaxLevel);
    if (lvl > 0) s.items[item.id] = lvl;
  }
  const rt = plainObject(r.talents);
  s.talents = {};
  for (const t of TALENTS) {
    const rank = safeInt(rt[t.id], 0, 0, t.max);
    if (rank > 0) s.talents[t.id] = rank;
  }

  const ra = plainObject(r.achievements);
  s.achievements = {};
  for (const a of ACHIEVEMENTS) if (Number.isFinite(Number(ra[a.id])) && Number(ra[a.id]) > 0) s.achievements[a.id] = Number(ra[a.id]);

  const rb = plainObject(r.bosses);
  s.bosses = {};
  for (const b of BOSSES) {
    const rec = plainObject(rb[b.id]);
    if (rec.defeated || Number(rec.kills) > 0) {
      s.bosses[b.id] = {
        defeated: !!rec.defeated,
        kills: safeInt(rec.kills, 0, 0, 1e9),
        bestTimeMs: safeNum(rec.bestTimeMs, 0, 0, 1e12),
      };
    }
  }
  s.roshanKills = safeInt(r.roshanKills, 0, 0, 1e9);
  s.bestCombo = safeInt(r.bestCombo, 0, 0, 1e9);
  s.combo = safeInt(r.combo, 0, 0, 1e9);
  s.lastTapAt = safeNum(r.lastTapAt, 0, 0, now + 86400000);
  s.ultCharge = safeNum(r.ultCharge, 0, 0, 100);
  s.ultActiveUntil = safeNum(r.ultActiveUntil, 0, 0, now + 86400000);
  const rc = plainObject(r.cooldowns);
  s.cooldowns = { q: safeNum(rc.q, 0, 0, now + 86400000), w: safeNum(rc.w, 0, 0, now + 86400000), e: safeNum(rc.e, 0, 0, now + 86400000) };
  const rab = plainObject(r.abilities);
  s.abilities = { q: true, w: !!rab.w, e: !!rab.e };
  s.goldRushUntil = safeNum(r.goldRushUntil, 0, 0, now + 86400000);
  s.synergyUntil = safeNum(r.synergyUntil, 0, 0, now + 86400000);
  const re = plainObject(r.activeEvent);
  s.activeEvent = (re.id && EVENTS[re.id] && Number.isFinite(Number(re.endsAt))) ? { id: re.id, endsAt: Number(re.endsAt) } : null;
  s.eventCooldownUntil = safeNum(r.eventCooldownUntil, 0, 0, now + 86400000);
  const rr = plainObject(r.raid);
  if (rr.type && rr.id && Number(rr.hp) > 0 && Number(rr.endsAt) > 0) {
    const isRoshan = rr.type === 'roshan';
    s.raid = {
      type: isRoshan ? 'roshan' : 'boss', id: String(rr.id), name: String(rr.name || (isRoshan ? ROSHAN.name : 'Босс')),
      title: String(rr.title || ''), art: String(rr.art || (isRoshan ? 'roshan' : 'ghoul')),
      hp: safeNum(rr.hp, 1, 0.01, 1e42), maxHp: safeNum(rr.maxHp, Number(rr.hp) || 1, 1, 1e42),
      endsAt: safeNum(rr.endsAt, now, 0, now + 86400000 * 30), startedAt: safeNum(rr.startedAt, now, 0, now + 86400000 * 30),
      timeLimit: safeNum(rr.timeLimit, 60, 1, 3600),
    };
  }
  s.lootPity = safeInt(r.lootPity, 0, 0, BALANCE.lootPityLimit - 1);
  s.lootOpened = safeInt(r.lootOpened, 0, 0, 1e9);
  s.dailyStreak = safeInt(r.dailyStreak, 0, 0, 7);
  s.bestDailyStreak = safeInt(r.bestDailyStreak, s.dailyStreak, 0, 1000000);
  s.lastDailyDate = /^\d{4}-\d{2}-\d{2}$/.test(String(r.lastDailyDate || '')) ? String(r.lastDailyDate) : '';

  const rs = plainObject(r.stats);
  for (const key of Object.keys(s.stats)) s.stats[key] = safeNum(rs[key], 0, 0, 1e42);
  s.stats.kills = safeInt(s.stats.kills, 0, 0, 1e12);
  s.stats.crits = safeInt(s.stats.crits, 0, 0, 1e12);
  s.stats.bossKills = safeInt(s.stats.bossKills, 0, 0, 1e9);
  s.stats.ultUses = safeInt(s.stats.ultUses, 0, 0, 1e9);
  s.stats.abilityUses = safeInt(s.stats.abilityUses, 0, 0, 1e9);
  s.stats.itemsFound = safeInt(s.stats.itemsFound, 0, 0, 1e9);
  s.stats.dailyClaims = safeInt(s.stats.dailyClaims, 0, 0, 1e9);
  s.stats.upgradesBought = safeInt(s.stats.upgradesBought, 0, 0, 1e12);

  const rf = plainObject(r.flags);
  s.flags = { sound: !!rf.sound, haptics: rf.haptics !== false, tutorialSeen: !!rf.tutorialSeen };

  ensureUnlocks(s);
  // Если сохранение было повреждено и враг отсутствует/некорректен — создаём заново.
  if (!s.enemy || !Number.isFinite(s.enemy.hp) || s.enemy.hp <= 0) s.enemy = makeEnemy(s.stage);
  return s;
}

export function ensureUnlocks(state) {
  const newly = [];
  if (!state.abilities) state.abilities = { q: true, w: false, e: false };
  state.abilities.q = true;
  if (state.maxStage >= 3 && !state.abilities.w) { state.abilities.w = true; newly.push('w'); }
  if (state.maxStage >= 6 && !state.abilities.e) { state.abilities.e = true; newly.push('e'); }
  return newly;
}

// ───────────────────────────── Характеристики ─────────────────────────────
function sumItemMod(state, key) {
  let sum = 0;
  for (const [id, level] of Object.entries(state.items || {})) {
    const item = ITEM_MAP[id];
    if (!item || !level) continue;
    const raw = item.mods[key];
    if (typeof raw === 'number') sum += raw * itemScale(level);
  }
  return sum;
}

function sumHeroPassive(state, key) {
  let sum = 0;
  for (const hero of HEROES) {
    if ((state.heroes || {})[hero.id] > 0 && typeof hero.passive[key] === 'number') sum += hero.passive[key];
  }
  return sum;
}

function talentRank(state, id) {
  return (state.talents || {})[id] || 0;
}

export function getStats(state, now = Date.now()) {
  const rank = id => talentRank(state, id);
  const item = key => sumItemMod(state, key);
  const passive = key => sumHeroPassive(state, key);
  const wrath = now < (state.ultActiveUntil || 0);
  const synergy = now < (state.synergyUntil || 0) && rank('synergy') > 0;
  const goldRush = now < (state.goldRushUntil || 0);
  const ev = state.activeEvent && state.activeEvent.endsAt > now ? EVENTS[state.activeEvent.id] : null;

  let trophyPct = 0;
  for (const boss of BOSSES) if (state.bosses?.[boss.id]?.defeated) trophyPct += boss.trophyPct;
  if (state.roshanKills > 0) trophyPct += ROSHAN.trophyPct;

  const allMult = (1 + 0.02 * (state.level - 1))
    * (1 + 0.03 * state.souls)
    * (1 + item('allPct'))
    * (1 + trophyPct)
    * (1 + (synergy ? 0.10 * rank('synergy') : 0));

  const ultPower = 1 + item('ultPowerPct');
  const ultTapMult = 3 * ultPower;
  const ultDpsMult = 2 * ultPower;

  const tapMult = 1 + item('tapPct') + passive('tapPct') + 0.08 * rank('blood');
  let tapBase = (BALANCE.baseTap + BALANCE.bladePerLevel * (state.upgrades?.blade || 0)) * allMult * tapMult;
  if (ev?.id === 'meteor') tapBase *= 2;
  if (wrath) tapBase *= ultTapMult;

  let heroDpsRaw = 0;
  for (const hero of HEROES) {
    const lvl = state.heroes?.[hero.id] || 0;
    if (lvl > 0) heroDpsRaw += heroDpsAt(hero, lvl);
  }
  const dpsMult = 1 + 0.08 * (state.upgrades?.banner || 0) + item('dpsPct') + passive('dpsPct') + 0.08 * rank('flow');
  let dps = heroDpsRaw * dpsMult * allMult;
  if (ev?.id === 'spirits') dps *= 2.5;
  if (wrath) dps *= ultDpsMult;

  const critChance = Math.min(BALANCE.critCap, 0.05 + 0.01 * (state.upgrades?.crit || 0)
    + passive('critChance') + item('critChance') + 0.02 * rank('chosen') + (wrath ? 0.25 : 0));
  const critMult = 2 + 0.15 * (state.upgrades?.critdmg || 0) + passive('critMult') + item('critMult') + 0.10 * rank('steel');
  const comboMax = 25 + 2 * (state.upgrades?.combo || 0);

  const goldMult = (1 + 0.10 * (state.upgrades?.gold || 0))
    * (1 + 0.10 * rank('greed'))
    * (1 + item('goldPct'))
    * (1 + 0.015 * state.souls)
    * (1 + passive('goldPct'))
    * (goldRush ? 3 : 1)
    * (ev?.id === 'goblin' ? 2.5 : 1);
  const crystalMult = (1 + 0.08 * (state.upgrades?.luck || 0)) * (1 + 0.10 * rank('fortune')) * (1 + item('crystalPct'));
  const xpMult = (1 + 0.10 * (state.upgrades?.xp || 0)) * (1 + 0.15 * rank('wisdom'));
  const cooldownRate = Math.min(3, 1 + 0.025 * (state.upgrades?.cooldown || 0) + 0.05 * rank('time') + item('cooldownPct') + passive('cooldownPct'));
  const abilityPct = 1 + 0.08 * rank('echo') + item('abilityPct') + passive('abilityPct');
  const bossPct = 1 + 0.10 * rank('slayer') + item('bossPct') + passive('bossPct');
  const ultChargeRate = 1 + passive('ultChargePct') + item('ultChargePct');
  const ultDuration = 10000 + item('ultDurationMs');

  return {
    allMult, tapBase, tapMult, heroDpsRaw, dps, dpsMult, critChance, critMult, comboMax,
    goldMult, crystalMult, xpMult, cooldownRate, abilityPct, bossPct,
    ultChargeRate, ultDuration, ultTapMult, ultDpsMult, ultPower,
    danceBonus: 1 + 0.15 * rank('dance'), trophyPct,
    wrath, synergy, goldRush, activeEvent: ev,
    prestigeDmgBonus: 1 + 0.03 * state.souls, prestigeGoldBonus: 1 + 0.015 * state.souls,
  };
}

export function enemyBossMult(stats, target) {
  return target && (target.isBoss || target.isElite || target.isRaid) ? stats.bossPct : 1;
}

// ───────────────────────────── Достижения и награды ─────────────────────────────
export function checkAchievements(state, now = Date.now()) {
  const unlocked = [];
  for (const a of ACHIEVEMENTS) {
    if (state.achievements[a.id]) continue;
    let value = 0;
    try { value = Number(a.metric(state)) || 0; } catch { value = 0; }
    if (value < a.target) continue;
    state.achievements[a.id] = now;
    const reward = a.reward || {};
    if (reward.gold) { state.gold += reward.gold; state.stats.totalGold += reward.gold; }
    if (reward.crystals) { state.crystals += reward.crystals; state.stats.totalCrystals += reward.crystals; }
    if (reward.talentPoints) state.talentPoints += reward.talentPoints;
    unlocked.push({ id: a.id, name: a.name, reward });
  }
  return unlocked;
}

export function achievementProgress(state, a) {
  let value = 0;
  try { value = Number(a.metric(state)) || 0; } catch { value = 0; }
  return { value: Math.min(value, a.target), raw: value, done: !!state.achievements[a.id] };
}

function applyXp(state, amount) {
  state.xp += amount;
  let levels = 0;
  let guard = 0;
  while (state.xp >= xpForLevel(state.level) && guard < 100000) {
    state.xp -= xpForLevel(state.level);
    state.level++;
    state.talentPoints += 1 + (state.level % 5 === 0 ? 1 : 0);
    levels++;
    guard++;
  }
  return levels;
}

function addItemCopy(state, itemId) {
  const item = ITEM_MAP[itemId];
  if (!item) return null;
  const owned = state.items[itemId] || 0;
  let isNew = false, refund = 0, level = owned;
  if (owned <= 0) {
    state.items[itemId] = 1;
    level = 1; isNew = true;
    state.stats.itemsFound++;
  } else if (owned < BALANCE.itemMaxLevel) {
    state.items[itemId] = owned + 1;
    level = owned + 1;
  } else {
    const refunds = { common: 15, rare: 25, epic: 50, legendary: 100, mythic: 250 };
    refund = refunds[item.rarity] || 20;
    state.crystals += refund;
    state.stats.totalCrystals += refund;
  }
  return { itemId, isNew, level, refund };
}

export function triggerRandomEvent(state, now = Date.now(), rng = Math.random, forcedId = null) {
  let id = forcedId;
  if (!id) {
    if (state.activeEvent?.endsAt > now) return null;
    const roll = rng();
    if (roll < 0.30) id = 'goblin';
    else if (roll < 0.58) id = 'meteor';
    else if (roll < 0.83) id = 'spirits';
    else id = 'treasure';
  }
  const def = EVENTS[id];
  if (!def) return null;
  const stats = getStats(state, now);
  if (id === 'treasure') {
    const gold = Math.max(1, Math.floor((35 + state.stage * 14) * stats.goldMult));
    const crystals = Math.max(1, Math.floor(stats.crystalMult));
    state.gold += gold; state.stats.totalGold += gold;
    state.crystals += crystals; state.stats.totalCrystals += crystals;
    state.eventCooldownUntil = now + BALANCE.eventCooldownMs;
    return { type: 'instant', id, name: def.name, gold, crystals, icon: def.icon, color: def.color };
  }
  const endsAt = now + def.duration;
  state.activeEvent = { id, endsAt };
  state.eventCooldownUntil = now + BALANCE.eventCooldownMs;
  return { type: 'timed', id, name: def.name, desc: def.desc, endsAt, duration: def.duration, icon: def.icon, color: def.color };
}

function grantRegularKill(state, now, rng, options = {}) {
  const enemy = state.enemy || makeEnemy(state.stage);
  const stats = getStats(state, now);
  const gold = Math.max(1, Math.floor(enemy.rewardGold * stats.goldMult));
  const xp = Math.max(1, Math.floor(enemy.rewardXp * stats.xpMult));
  let crystals = 0;
  if (enemy.isBoss) crystals = Math.max(1, Math.floor((2 + Math.floor(state.stage / 10)) * stats.crystalMult));

  state.gold += gold; state.stats.totalGold += gold;
  const levelsGained = applyXp(state, xp);
  if (crystals) { state.crystals += crystals; state.stats.totalCrystals += crystals; }
  state.stats.kills++;
  const unlockedAbilities = ensureUnlocks(state);

  const stageBefore = state.stage;
  state.stage++;
  state.runMaxStage = Math.max(state.runMaxStage, state.stage);
  state.maxStage = Math.max(state.maxStage, state.stage);
  const newUnlocks = ensureUnlocks(state);
  for (const u of newUnlocks) if (!unlockedAbilities.includes(u)) unlockedAbilities.push(u);
  state.enemy = makeEnemy(state.stage);

  let event = null;
  if (!options.offline && !options.skipEvents && !state.activeEvent && now >= (state.eventCooldownUntil || 0)
      && state.stage >= 2 && rng() < BALANCE.eventChance) {
    event = triggerRandomEvent(state, now, rng);
  }
  if (now >= (state.ultActiveUntil || 0)) {
    state.ultCharge = Math.min(100, (state.ultCharge || 0) + BALANCE.ultGainPerKill * stats.ultChargeRate);
  }
  return {
    type: 'kill', enemyName: enemy.name, isBoss: !!enemy.isBoss, isElite: !!enemy.isElite,
    gold, xp, crystals, levelsGained, stageBefore, stageAfter: state.stage,
    unlockedAbilities, event,
  };
}

function finishRaid(state, now, rng, extra = {}) {
  const raid = state.raid;
  if (!raid) return null;
  state.raid = null;
  state.combo = 0;
  state.lastTapAt = 0;
  const stats = getStats(state, now);
  const finishedAt = extra.finishedAt ?? now;
  const timeMs = Math.max(0, Math.min(finishedAt, raid.endsAt) - raid.startedAt);

  if (raid.type === 'roshan') {
    const index = state.roshanKills || 0;
    state.roshanKills = index + 1;
    let crystals = Math.max(1, Math.floor(ROSHAN.crystals * (1 + 0.25 * index) * stats.crystalMult));
    const gold = Math.max(1, Math.floor(goldAt(Math.max(state.stage, ROSHAN.reqStage)) * 15 * stats.goldMult));
    let item = null;
    if (index === 0) item = addItemCopy(state, 'aegis');
    else if ((state.items.aegis || 0) < BALANCE.itemMaxLevel) item = addItemCopy(state, 'aegis');
    else crystals += 25;
    state.gold += gold; state.stats.totalGold += gold;
    state.crystals += crystals; state.stats.totalCrystals += crystals;
    state.stats.bossKills++;
    const newAchievements = checkAchievements(state, now);
    return {
      type: 'roshan', victory: true, id: 'roshan', name: ROSHAN.name, gold, crystals, item,
      firstKill: index === 0, timeMs, newAchievements,
    };
  }

  const boss = BOSS_MAP[raid.id];
  if (!boss) return null;
  const prev = state.bosses[raid.id] || { defeated: false, kills: 0, bestTimeMs: 0 };
  const firstKill = !prev.defeated;
  state.bosses[raid.id] = {
    defeated: true,
    kills: (prev.kills || 0) + 1,
    bestTimeMs: (!prev.bestTimeMs || timeMs < prev.bestTimeMs) ? timeMs : prev.bestTimeMs,
  };
  let crystals = firstKill ? boss.crystals : Math.max(1, Math.ceil(boss.crystals * 0.3));
  crystals = Math.max(1, Math.floor(crystals * stats.crystalMult));
  const gold = Math.max(1, Math.floor(goldAt(Math.max(boss.reqStage, state.stage)) * 18 * stats.goldMult));
  let item = null;
  if (firstKill && boss.drop) item = addItemCopy(state, boss.drop);
  state.gold += gold; state.stats.totalGold += gold;
  state.crystals += crystals; state.stats.totalCrystals += crystals;
  state.stats.bossKills++;
  const newAchievements = checkAchievements(state, now);
  return {
    type: 'boss', victory: true, id: raid.id, name: boss.name, gold, crystals, item,
    firstKill, timeMs, trophyPct: firstKill ? boss.trophyPct : 0, newAchievements,
  };
}

function timeoutRaid(state, now) {
  if (state.raid && now >= state.raid.endsAt) {
    const old = state.raid;
    state.raid = null;
    state.combo = 0;
    state.lastTapAt = 0;
    return { id: old.id, name: old.name, type: old.type };
  }
  return null;
}

// ───────────────────────────── Бой ─────────────────────────────
export function attack(state, now = Date.now(), rng = Math.random) {
  const raidFailed = timeoutRaid(state, now);
  if (now - (state.lastTapAt || 0) > BALANCE.comboWindowMs) state.combo = 0;
  const stats = getStats(state, now);
  const combo = Math.min(stats.comboMax, (state.combo || 0) + 1);
  state.combo = combo;
  state.lastTapAt = now;
  state.bestCombo = Math.max(state.bestCombo || 0, combo);

  const crit = rng() < stats.critChance;
  let base = stats.tapBase * (1 + combo * BALANCE.comboPerStack);
  if (combo >= stats.comboMax) base *= stats.danceBonus;
  if (crit) base *= stats.critMult;

  const raid = state.raid;
  const target = raid || state.enemy;
  if (raid && !target.isRaid) target.isRaid = true;
  base *= enemyBossMult(stats, target);
  const damage = Math.max(1, Math.floor(base));
  target.hp = Math.max(0, target.hp - damage);
  state.stats.highestHit = Math.max(state.stats.highestHit || 0, damage);
  if (crit) state.stats.crits++;

  if (!stats.wrath) {
    const gain = BALANCE.ultGainPerTap * stats.ultChargeRate;
    state.ultCharge = Math.min(100, (state.ultCharge || 0) + gain);
  }

  const result = {
    ok: true, damage, crit, combo, comboMax: stats.comboMax,
    targetHp: target.hp, targetMaxHp: target.maxHp, raid: !!raid, raidFailed,
    kill: null, newAchievements: [], targetName: target.name,
  };

  if (target.hp <= 0) {
    if (raid) result.raidResult = finishRaid(state, now, rng);
    else result.kill = grantRegularKill(state, now, rng, {});
  }
  result.newAchievements = checkAchievements(state, now);
  return result;
}

export function tick(state, now = Date.now(), rng = Math.random) {
  const prev = state.lastTick || now;
  const dtMsRaw = now - prev;
  if (dtMsRaw <= 0) return { dpsDamage: 0, kills: [], newAchievements: [], expiredEvent: null, raidFailed: null, raidResult: null };
  const dtMs = Math.min(dtMsRaw, 10 * 60000);
  state.lastTick = now;
  state.stats.playTimeMs = (state.stats.playTimeMs || 0) + dtMs;
  const result = {
    dpsDamage: 0, kills: [], newAchievements: [], expiredEvent: null, raidFailed: null,
    raidResult: null, comboReset: false, wrathEnded: false, goldRushEnded: false, timeout: false,
  };

  if (state.activeEvent && now >= state.activeEvent.endsAt) {
    result.expiredEvent = state.activeEvent.id;
    state.activeEvent = null;
  }
  if ((state.combo || 0) > 0 && now - (state.lastTapAt || 0) > BALANCE.comboWindowMs) {
    state.combo = 0;
    result.comboReset = true;
  }
  if ((state.ultActiveUntil || 0) > prev && now >= state.ultActiveUntil) result.wrathEnded = true;
  if ((state.goldRushUntil || 0) > prev && now >= state.goldRushUntil) result.goldRushEnded = true;

  if (state.raid) {
    const raid = state.raid;
    raid.isRaid = true;
    const activeStart = Math.max(prev, raid.startedAt || prev);
    const activeEnd = Math.min(now, raid.endsAt);
    const activeMs = Math.max(0, activeEnd - activeStart);
    const stats = getStats(state, now);
    if (activeMs > 0) {
      const dmg = stats.dps * stats.bossPct * (activeMs / 1000);
      if (dmg > 0) {
        raid.hp = Math.max(0, raid.hp - dmg);
        result.dpsDamage += dmg;
      }
      if (raid.hp <= 0) {
        result.raidResult = finishRaid(state, now, rng, { finishedAt: activeEnd });
        result.newAchievements = result.raidResult?.newAchievements || [];
        return result;
      }
    }
    if (now >= raid.endsAt) {
      const old = { ...raid };
      state.raid = null;
      state.combo = 0;
      result.raidFailed = { id: old.id, name: old.name, type: old.type };
      result.newAchievements = checkAchievements(state, now);
      return result;
    }
    if (now >= (state.ultActiveUntil || 0) && (state.ultCharge || 0) < 100) {
      state.ultCharge = Math.min(100, state.ultCharge + BALANCE.ultGainPerSecond * (dtMs / 1000) * stats.ultChargeRate);
    }
    return result;
  }

  const stats = getStats(state, now);
  const totalDpsDamage = stats.dps * (dtMs / 1000);
  if (totalDpsDamage > 0) {
    let remaining = totalDpsDamage;
    let guard = 0;
    while (remaining > 0.001 && guard < 30) {
      const enemy = state.enemy;
      if (!enemy) { state.enemy = makeEnemy(state.stage); break; }
      const mult = enemyBossMult(stats, enemy);
      const actual = remaining * mult;
      if (enemy.hp > actual) {
        enemy.hp -= actual;
        result.dpsDamage += actual;
        remaining = 0;
      } else {
        remaining -= enemy.hp / mult;
        result.dpsDamage += enemy.hp;
        enemy.hp = 0;
        const kill = grantRegularKill(state, now, rng, { skipEvents: false });
        result.kills.push(kill);
      }
      guard++;
    }
  }
  if (now >= (state.ultActiveUntil || 0) && (state.ultCharge || 0) < 100) {
    state.ultCharge = Math.min(100, state.ultCharge + BALANCE.ultGainPerSecond * (dtMs / 1000) * stats.ultChargeRate);
  }
  if (result.kills.length > 0) result.newAchievements = checkAchievements(state, now);
  return result;
}

export function castAbility(state, key, now = Date.now(), rng = Math.random) {
  if (key === 'r') return activateUlt(state, now);
  const def = ABILITIES[key];
  if (!def || key === 'r') return { ok: false, message: 'Неизвестная способность.' };
  const raidFailed = timeoutRaid(state, now);
  if (raidFailed) return { ok: false, message: 'Рейд уже завершён.', raidFailed };
  if (!state.abilities?.[key]) {
    const atStage = def.reqStage === 3 ? '3-м' : `${def.reqStage}-м`;
    return { ok: false, message: `Способность откроется на ${atStage} рубеже.` };
  }
  if ((state.cooldowns?.[key] || 0) > now) {
    return { ok: false, message: `Перезарядка: ${fmtClock(state.cooldowns[key] - now)}` };
  }
  if (!state.enemy && !state.raid) return { ok: false, message: 'Нет цели для способности.' };

  const stats = getStats(state, now);
  const cooldownMs = def.cooldown / stats.cooldownRate;
  state.cooldowns[key] = now + cooldownMs;
  state.stats.abilityUses = (state.stats.abilityUses || 0) + 1;
  if (talentRank(state, 'synergy') > 0) state.synergyUntil = now + 5000;

  if (key === 'e') {
    state.goldRushUntil = now + 8000;
    const newAchievements = checkAchievements(state, now);
    return { ok: true, key, damage: 0, goldRush: true, cooldownEndsAt: state.cooldowns[key], duration: 8000, newAchievements };
  }

  const raid = state.raid;
  const target = raid || state.enemy;
  if (raid && !target.isRaid) target.isRaid = true;
  let amount;
  if (key === 'q') amount = 6 * stats.tapBase * stats.abilityPct;
  else amount = 12 * stats.dps * stats.abilityPct;
  amount *= enemyBossMult(stats, target);
  const damage = Math.max(1, Math.floor(amount));
  target.hp = Math.max(0, target.hp - damage);
  state.stats.highestHit = Math.max(state.stats.highestHit || 0, damage);
  if (key === 'w' && raid) {
    raid.endsAt += 5000;
    raid.timeLimit = (raid.timeLimit || 60) + 5;
  }
  const result = {
    ok: true, key, damage, cooldownEndsAt: state.cooldowns[key], targetHp: target.hp,
    targetMaxHp: target.maxHp, raid: !!raid, kill: null, newAchievements: [],
  };
  if (target.hp <= 0) {
    if (raid) result.raidResult = finishRaid(state, now, rng);
    else result.kill = grantRegularKill(state, now, rng, {});
  }
  result.newAchievements = checkAchievements(state, now);
  return result;
}

export function activateUlt(state, now = Date.now()) {
  const raidFailed = timeoutRaid(state, now);
  if (raidFailed) return { ok: false, message: 'Рейд уже завершён.', raidFailed };
  if (now < (state.ultActiveUntil || 0)) return { ok: false, message: 'Гнев Древних уже активен.' };
  if ((state.ultCharge || 0) < 100) return { ok: false, message: `Заряд ультимейта: ${Math.floor(state.ultCharge || 0)}%. Атакуйте, чтобы зарядить его.` };
  const stats = getStats(state, now);
  state.ultCharge = 0;
  state.ultActiveUntil = now + stats.ultDuration;
  state.stats.ultUses = (state.stats.ultUses || 0) + 1;
  return { ok: true, key: 'r', endsAt: state.ultActiveUntil, duration: stats.ultDuration, newAchievements: checkAchievements(state, now) };
}

// ───────────────────────────── Магазины и прокачка ─────────────────────────────
export function buyUpgrade(state, id, count = 1) {
  const u = UPGRADE_MAP[id];
  if (!u) return { ok: false, message: 'Улучшение не найдено.' };
  const level = state.upgrades[id] || 0;
  const n = Math.min(Math.max(1, Math.trunc(count)), u.max - level);
  if (n <= 0) return { ok: false, message: 'Достигнут максимальный уровень.' };
  const cost = upgradeCostMany(id, level, n);
  if (state.gold < cost) return { ok: false, message: `Не хватает ${fmt(cost - state.gold)} золота.` };
  state.gold -= cost;
  state.upgrades[id] = level + n;
  state.stats.upgradesBought = (state.stats.upgradesBought || 0) + n;
  return { ok: true, bought: n, spent: cost, level: state.upgrades[id] };
}

export function buyHero(state, id, now = Date.now()) {
  const hero = HERO_MAP[id];
  if (!hero) return { ok: false, message: 'Герой не найден.' };
  if ((state.heroes[id] || 0) > 0) return { ok: false, message: 'Этот герой уже в отряде.' };
  if (hero.cost <= 0) return { ok: false, message: 'Этот герой уже с вами.' };
  if (state.gold < hero.cost) return { ok: false, message: `Не хватает ${fmt(hero.cost - state.gold)} золота.` };
  state.gold -= hero.cost;
  state.heroes[id] = 1;
  const newAchievements = checkAchievements(state, now);
  return { ok: true, heroId: id, name: hero.name, spent: hero.cost, newAchievements };
}

export function upgradeHero(state, id, count = 1) {
  const hero = HERO_MAP[id];
  if (!hero) return { ok: false, message: 'Герой не найден.' };
  const level = state.heroes[id] || 0;
  if (level <= 0) return { ok: false, message: 'Сначала наймите героя.' };
  const n = Math.min(Math.max(1, Math.trunc(count)), 500 - level);
  if (n <= 0) return { ok: false, message: 'Герой достиг максимального уровня.' };
  let cost = 0;
  for (let i = 0; i < n; i++) cost += heroUpgradeCost(hero, level + i);
  if (state.gold < cost) return { ok: false, message: `Не хватает ${fmt(cost - state.gold)} золота.` };
  state.gold -= cost;
  state.heroes[id] = level + n;
  state.stats.upgradesBought = (state.stats.upgradesBought || 0) + n;
  return { ok: true, heroId: id, bought: n, spent: cost, level: state.heroes[id] };
}

export function buyItem(state, id, currency = null, now = Date.now()) {
  const item = ITEM_MAP[id];
  if (!item) return { ok: false, message: 'Артефакт не найден.' };
  if ((state.items[id] || 0) > 0) return { ok: false, message: 'Артефакт уже открыт.' };
  if (item.source === 'roshan' || !item.crystalPrice && !item.priceGold) return { ok: false, message: 'Этот артефакт добывается только с Рошана.' };
  const cur = currency || (item.priceGold && item.source === 'gold' ? 'gold' : 'crystals');
  const cost = cur === 'gold' ? item.priceGold : item.crystalPrice;
  if (!cost) return { ok: false, message: 'Этот артефакт нельзя купить за эту валюту.' };
  if (cur === 'gold' && state.gold < cost) return { ok: false, message: `Не хватает ${fmt(cost - state.gold)} золота.` };
  if (cur === 'crystals' && state.crystals < cost) return { ok: false, message: `Не хватает ${fmt(cost - state.crystals)} кристаллов.` };
  if (cur === 'gold') state.gold -= cost; else state.crystals -= cost;
  state.items[id] = 1;
  state.stats.itemsFound++;
  const newAchievements = checkAchievements(state, now);
  return { ok: true, itemId: id, name: item.name, currency: cur, spent: cost, newAchievements };
}

export function upgradeItem(state, id) {
  const item = ITEM_MAP[id];
  if (!item) return { ok: false, message: 'Артефакт не найден.' };
  const level = state.items[id] || 0;
  if (level <= 0) return { ok: false, message: 'Сначала получите артефакт.' };
  if (level >= BALANCE.itemMaxLevel) return { ok: false, message: 'Артефакт достиг максимального уровня.' };
  const cost = itemUpgradeCost(item, level);
  if (state.gold < cost) return { ok: false, message: `Не хватает ${fmt(cost - state.gold)} золота.` };
  state.gold -= cost;
  state.items[id] = level + 1;
  return { ok: true, itemId: id, spent: cost, level: state.items[id] };
}

function rollLootRarity(state, rng) {
  if ((state.lootPity || 0) >= BALANCE.lootPityLimit - 1) {
    const weights = { epic: LOOT_WEIGHTS.epic, legendary: LOOT_WEIGHTS.legendary, mythic: LOOT_WEIGHTS.mythic };
    const total = weights.epic + weights.legendary + weights.mythic;
    let roll = rng() * total;
    for (const rarity of ['epic', 'legendary', 'mythic']) {
      if (roll < weights[rarity]) return rarity;
      roll -= weights[rarity];
    }
    return 'epic';
  }
  let roll = rng();
  for (const rarity of RARITY_ORDER) {
    if (roll < LOOT_WEIGHTS[rarity]) return rarity;
    roll -= LOOT_WEIGHTS[rarity];
  }
  return 'common';
}

export function lootGuaranteeRemaining(state) {
  return Math.max(1, BALANCE.lootPityLimit - (state.lootPity || 0));
}

export function drawLoot(state, count = 1, now = Date.now(), rng = Math.random) {
  const n = count === 10 ? 10 : Math.max(1, Math.trunc(count));
  const cost = n === 10 ? BALANCE.lootCost10 : BALANCE.lootCost * n;
  if (state.crystals < cost) return { ok: false, message: `Не хватает ${fmt(cost - state.crystals)} кристаллов.` };
  state.crystals -= cost;
  const results = [];
  for (let i = 0; i < n; i++) {
    const rarity = rollLootRarity(state, rng);
    const pool = ITEMS.filter(it => it.lootable && it.rarity === rarity);
    const pick = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
    const add = addItemCopy(state, pick.id);
    state.lootOpened = (state.lootOpened || 0) + 1;
    if (RARITY_ORDER.indexOf(rarity) >= 2) state.lootPity = 0;
    else state.lootPity = Math.min(BALANCE.lootPityLimit - 1, (state.lootPity || 0) + 1);
    results.push({ ...add, rarity, name: pick.name, subtitle: pick.subtitle, accent: pick.accent });
  }
  const newAchievements = checkAchievements(state, now);
  return { ok: true, results, spent: cost, count: n, lootPity: state.lootPity, newAchievements };
}

export function talentRequirement(talent) {
  if (!talent || talent.tier <= 1) return null;
  return TALENTS.find(t => t.branch === talent.branch && t.tier === talent.tier - 1) || null;
}

export function talentInfo(state, talent) {
  const rank = state.talents[talent.id] || 0;
  const req = talentRequirement(talent);
  const reqRank = rank >= talent.max ? talent.max : 2;
  const reqOk = !req || (state.talents[req.id] || 0) >= 2;
  let reason = '';
  if (rank >= talent.max) reason = 'Максимальный ранг';
  else if (!reqOk) reason = `Нужно: «${req.name}» — 2 ур.`;
  else if ((state.talentPoints || 0) < 1) reason = 'Нет очков талантов';
  return { rank, max: talent.max, req, reqNeeded: 2, reqOk, canLearn: reason === '', reason };
}

export function learnTalent(state, id) {
  const t = TALENT_MAP[id];
  if (!t) return { ok: false, message: 'Талант не найден.' };
  const info = talentInfo(state, t);
  if (!info.canLearn) return { ok: false, message: info.reason || 'Нельзя изучить талант.' };
  state.talentPoints--;
  state.talents[id] = info.rank + 1;
  return { ok: true, talentId: id, rank: state.talents[id], name: t.name };
}

export function resetTalents(state) {
  const spent = TALENTS.reduce((sum, t) => sum + (state.talents[t.id] || 0), 0);
  if (spent <= 0) return { ok: false, message: 'Нет изученных талантов.' };
  const cost = BALANCE.talentResetCost;
  if (state.crystals < cost) return { ok: false, message: `Для сброса нужно ${cost} кристаллов. Не хватает ${fmt(cost - state.crystals)}.` };
  state.crystals -= cost;
  state.talents = {};
  state.talentPoints = (state.talentPoints || 0) + spent;
  return { ok: true, refunded: spent, cost };
}

// ───────────────────────────── Рейды, Рошан, события ─────────────────────────────
export function bossesDefeatedCount(state) {
  return BOSSES.filter(b => state.bosses?.[b.id]?.defeated).length;
}

export function roshanHp(state) {
  return Math.ceil(ROSHAN.baseHp * Math.pow(BALANCE.roshanHpGrowth, state.roshanKills || 0));
}

export function startBoss(state, id, now = Date.now()) {
  if (state.raid) return { ok: false, message: 'Сначала завершите текущий рейд.' };
  const boss = BOSS_MAP[id];
  if (!boss) return { ok: false, message: 'Босс не найден.' };
  if (state.maxStage < boss.reqStage) return { ok: false, message: `Босс откроется на ${boss.reqStage}-м рубеже.` };
  state.combo = 0;
  state.lastTapAt = 0;
  state.raid = {
    type: 'boss', id: boss.id, name: boss.name, title: boss.title, art: boss.art, accent: boss.accent,
    hp: boss.hp, maxHp: boss.hp, endsAt: now + boss.timeLimit * 1000, startedAt: now,
    timeLimit: boss.timeLimit, reqStage: boss.reqStage, isRaid: true,
  };
  return { ok: true, raid: state.raid };
}

export function startRoshan(state, now = Date.now()) {
  if (state.raid) return { ok: false, message: 'Сначала завершите текущий рейд.' };
  if (state.maxStage < ROSHAN.reqStage) return { ok: false, message: `Охота на Рошана откроется на ${ROSHAN.reqStage}-м рубеже.` };
  const hp = roshanHp(state);
  state.combo = 0;
  state.lastTapAt = 0;
  state.raid = {
    type: 'roshan', id: 'roshan', name: ROSHAN.name, title: ROSHAN.title, art: ROSHAN.art, accent: ROSHAN.accent,
    hp, maxHp: hp, endsAt: now + ROSHAN.timeLimit * 1000, startedAt: now, timeLimit: ROSHAN.timeLimit, isRaid: true,
  };
  return { ok: true, raid: state.raid };
}

export function retreatRaid(state) {
  if (!state.raid) return { ok: false, message: 'Сейчас нет активного рейда.' };
  const name = state.raid.name;
  state.raid = null;
  state.combo = 0;
  state.lastTapAt = 0;
  return { ok: true, name };
}

// ───────────────────────────── Ежедневные награды и престиж ─────────────────────────────
export function getDailyInfo(state, now = Date.now()) {
  const today = dateKeyLocal(now);
  const claimedToday = state.lastDailyDate === today;
  let day;
  if (claimedToday) day = Math.min(7, Math.max(1, state.dailyStreak || 1));
  else if (state.lastDailyDate && dayDistance(state.lastDailyDate, now) === 1) day = ((state.dailyStreak || 0) % 7) + 1;
  else day = 1;
  const def = DAILY_REWARDS[day - 1];
  const gold = Math.ceil((200 + Math.max(1, state.maxStage) * 95) * (1 + 0.2 * (state.prestige || 0)) * def.goldMult);
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return {
    today, claimedToday, canClaim: !claimedToday, day, def, gold, crystals: def.crystals,
    msToMidnight: Math.max(0, midnight.getTime() - now),
  };
}

export function claimDaily(state, now = Date.now()) {
  const info = getDailyInfo(state, now);
  if (!info.canClaim) return { ok: false, message: 'Награда за сегодня уже получена. Возвращайтесь завтра!' };
  state.gold += info.gold; state.stats.totalGold += info.gold;
  state.crystals += info.crystals; state.stats.totalCrystals += info.crystals;
  state.dailyStreak = info.day;
  state.lastDailyDate = info.today;
  state.bestDailyStreak = Math.max(state.bestDailyStreak || 0, info.day);
  state.stats.dailyClaims = (state.stats.dailyClaims || 0) + 1;
  const newAchievements = checkAchievements(state, now);
  return { ok: true, day: info.day, gold: info.gold, crystals: info.crystals, title: info.def.title, newAchievements };
}

export function prestigeGain(state) {
  const stage = state.runMaxStage || 1;
  if (stage < BALANCE.prestigeStage) return 0;
  return Math.max(1, Math.floor(3 * Math.pow((stage - 10) / 10, 1.6)));
}

export function doPrestige(state, now = Date.now()) {
  if (state.raid) return { ok: false, message: 'Сначала завершите или покиньте рейд.' };
  const gain = prestigeGain(state);
  if (gain <= 0) return { ok: false, message: `Перерождение откроется на ${BALANCE.prestigeStage}-м рубеже за текущий цикл.` };
  state.prestige = (state.prestige || 0) + 1;
  state.souls = (state.souls || 0) + gain;
  state.gold = 0;
  state.stage = 1;
  state.runMaxStage = 1;
  state.enemy = makeEnemy(1);
  for (const u of UPGRADES) state.upgrades[u.id] = 0;
  for (const id of Object.keys(state.heroes)) state.heroes[id] = 1;
  state.combo = 0; state.lastTapAt = 0;
  state.ultCharge = 0; state.ultActiveUntil = 0;
  state.cooldowns = { q: 0, w: 0, e: 0 };
  state.goldRushUntil = 0; state.synergyUntil = 0;
  state.activeEvent = null; state.eventCooldownUntil = 0; state.raid = null;
  state.lastTick = now; state.lastSeen = now;
  const newAchievements = checkAchievements(state, now);
  return { ok: true, gain, prestige: state.prestige, souls: state.souls, newAchievements };
}

// ───────────────────────────── Оффлайн-прогресс ─────────────────────────────
export function applyOffline(state, now = Date.now(), rng = Math.random) {
  const rawAway = now - (state.lastSeen || now);
  if (rawAway < BALANCE.offlineMinMs) {
    state.lastSeen = now; state.lastTick = now;
    return null;
  }
  const elapsed = Math.min(rawAway, BALANCE.offlineCapMs);
  const startStage = state.stage;
  const startLevel = state.level;
  state.lastSeen = now; state.lastTick = now;
  const summary = {
    elapsedMs: elapsed, rawAwayMs: rawAway, capped: rawAway > elapsed,
    gold: 0, xp: 0, crystals: 0, kills: 0, stagesGained: 0,
    startStage, endStage: startStage, startLevel, endLevel: startLevel, levelsGained: 0,
    raidExpired: false, newAchievements: [], unlockedAbilities: [],
  };
  if (state.raid) {
    // Рейды не симулируются в офлайне: если игрок ушёл во время рейда, попытка считается прерванной.
    summary.raidExpired = true;
    state.raid = null; state.combo = 0; state.lastTapAt = 0;
  }
  // Временные эффекты за время отсутствия истекают.
  state.activeEvent = null; state.goldRushUntil = 0; state.synergyUntil = 0;
  state.combo = 0; state.lastTapAt = 0;

  let remainingMs = elapsed;
  let guard = 0;
  while (remainingMs > 100 && guard < 2000) {
    const enemy = state.enemy;
    if (!enemy) { state.enemy = makeEnemy(state.stage); continue; }
    const stats = getStats(state, now);
    const offlineDps = stats.dps + stats.tapBase * 1.5;
    if (!(offlineDps > 0)) break;
    const ttkMs = Math.max(800, (enemy.hp / offlineDps) * 1000);
    if (ttkMs > remainingMs) {
      enemy.hp = Math.max(1, enemy.hp - offlineDps * (remainingMs / 1000));
      remainingMs = 0;
      break;
    }
    remainingMs -= ttkMs;
    const kill = grantRegularKill(state, now, rng, { offline: true, skipEvents: true });
    summary.gold += kill.gold; summary.xp += kill.xp; summary.crystals += kill.crystals;
    summary.kills++;
    for (const u of kill.unlockedAbilities) if (!summary.unlockedAbilities.includes(u)) summary.unlockedAbilities.push(u);
    guard++;
  }
  summary.endStage = state.stage;
  summary.stagesGained = state.stage - startStage;
  summary.endLevel = state.level;
  summary.levelsGained = Math.max(0, state.level - startLevel);
  summary.newAchievements = checkAchievements(state, now);
  state.stats.offlineTimeMs = (state.stats.offlineTimeMs || 0) + elapsed;
  state.lastSeen = now; state.lastTick = now;
  return summary;
}

// ───────────────────────────── Утилиты для интерфейса ─────────────────────────────
export function getXpProgress(state) {
  const need = xpForLevel(state.level);
  return { xp: state.xp, need, fraction: Math.min(1, Math.max(0, state.xp / need)) };
}

export function countOwnedHeroes(state) {
  return HEROES.filter(h => (state.heroes[h.id] || 0) > 0).length;
}

export function countOwnedItems(state) {
  return ITEMS.filter(i => (state.items[i.id] || 0) > 0).length;
}

export function countSpentTalents(state) {
  return TALENTS.reduce((sum, t) => sum + (state.talents[t.id] || 0), 0);
}

export function totalHeroDps(state) {
  let sum = 0;
  for (const h of HEROES) { const lvl = state.heroes[h.id] || 0; if (lvl > 0) sum += heroDpsAt(h, lvl); }
  return sum;
}

export function bossBestTime(state, id) {
  return state.bosses?.[id]?.bestTimeMs || 0;
}

export function getTrophyPct(state) {
  let pctValue = 0;
  for (const b of BOSSES) if (state.bosses?.[b.id]?.defeated) pctValue += b.trophyPct;
  if (state.roshanKills > 0) pctValue += ROSHAN.trophyPct;
  return pctValue;
}

export { RARITIES, ITEMS, HEROES, BOSSES, ROSHAN, TALENTS, TALENT_BRANCHES, ACHIEVEMENTS, UPGRADES } from './data.js';
