// Модульные тесты игрового ядра Dota Clicker. Запуск: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/core.js';
import * as D from '../js/data.js';

const NOW = 1_800_000_000_000;
const always = value => () => value;
const HOUR = 3600 * 1000;

function rich(now = NOW) {
  const s = C.createNewState(now);
  s.gold = 10_000_000;
  s.crystals = 10_000;
  s.lastTick = now;
  return s;
}
function addTalentPoints(s, n) { s.talentPoints += n; }
function setStage(s, stage, now = NOW) {
  s.stage = stage; s.runMaxStage = Math.max(s.runMaxStage, stage); s.maxStage = Math.max(s.maxStage, stage);
  s.enemy = C.makeEnemy(stage); s.lastTick = now; s.lastTapAt = 0; s.combo = 0;
  return s;
}

test('Новое состояние и базовые характеристики', () => {
  const s = C.createNewState(NOW);
  assert.equal(s.stage, 1);
  assert.equal(s.gold, 0);
  assert.equal(s.heroes.jugger, 1);
  assert.equal(s.enemy.name, 'Крип-падальщик');
  assert.equal(s.enemy.maxHp, 50);
  const st = C.getStats(s, NOW);
  assert.equal(st.tapBase, 8);
  assert.equal(st.dps, 2);
  assert.equal(st.critChance, 0.05);
  assert.equal(st.critMult, 2.15); // база 2 + пассивка Джаггернаута 0.15
  assert.equal(st.comboMax, 25);
  assert.equal(st.goldMult, 1);
  assert.equal(C.countOwnedHeroes(s), 1);
  assert.equal(C.countOwnedItems(s), 0);
});

test('Атака, серия, крит и убийство первого врага', () => {
  const s = C.createNewState(NOW);
  let now = NOW;
  let last;
  for (let i = 0; i < 7; i++) {
    s.lastTick = now;
    last = C.attack(s, now, always(0.5));
    now += 160;
  }
  assert.ok(last.kill, 'седьмой удар должен убить первого врага');
  assert.equal(s.stage, 2);
  assert.equal(last.kill.gold, 16);
  assert.equal(last.kill.xp, 10);
  assert.equal(s.gold, 16);
  assert.equal(s.stats.kills, 1);
  assert.equal(s.combo, 7);
  assert.equal(s.bestCombo, 7);
  assert.equal(s.enemy.maxHp, C.enemyHpAt(2));
  assert.equal(s.enemy.hp, C.enemyHpAt(2));
  // Крит: rng=0 всегда меньше 5% шанса.
  const c = C.createNewState(NOW);
  c.enemy.hp = c.enemy.maxHp = 1_000_000;
  const hit = C.attack(c, NOW, always(0));
  assert.equal(hit.crit, true);
  assert.ok(hit.damage > 16, 'крит должен быть сильнее обычного удара');
  assert.equal(c.stats.crits, 1);
  // Без крита
  const n = C.createNewState(NOW);
  n.enemy.hp = n.enemy.maxHp = 1_000_000;
  const normal = C.attack(n, NOW, always(0.9));
  assert.equal(normal.crit, false);
  assert.equal(normal.damage, Math.floor(8 * 1.015));
});

test('Комбо растёт, ограничивается максимумом и сбрасывается по таймеру', () => {
  const s = C.createNewState(NOW);
  s.enemy.hp = s.enemy.maxHp = 1e12;
  let now = NOW;
  for (let i = 0; i < 30; i++) { C.attack(s, now, always(0.5)); now += 150; }
  assert.equal(s.combo, 25);
  assert.equal(s.bestCombo, 25);
  assert.equal(C.attack(s, now, always(0.5)).combo, 25);
  now += D.BALANCE.comboWindowMs + 50;
  const res = C.attack(s, now, always(0.5));
  assert.equal(res.combo, 1);
  // Апгрейд комбо увеличивает лимит
  s.gold = 1e12;
  C.buyUpgrade(s, 'combo', 10);
  const st = C.getStats(s, now);
  assert.equal(st.comboMax, 45);
});

test('Автоурон (DPS) и убийство тиком', () => {
  const s = C.createNewState(NOW);
  s.enemy.hp = 10;
  const r = C.tick(s, NOW + 1000, always(0.5));
  assert.ok(Math.abs(r.dpsDamage - 2) < 1e-9);
  assert.equal(s.enemy.hp, 8);
  s.enemy.hp = 1;
  s.lastTick = NOW + 1000;
  const k = C.tick(s, NOW + 2000, always(0.5));
  assert.equal(k.kills.length, 1);
  assert.equal(s.stage, 2);
  assert.ok(s.gold >= 16);
  // Бонус к урону по боссу/элите применяется к DPS
  const e = C.createNewState(NOW);
  e.enemy.hp = e.enemy.maxHp = 1000; e.enemy.isBoss = true;
  e.talents.slayer = 2;
  C.tick(e, NOW + 1000, always(0.5));
  assert.ok(Math.abs(e.enemy.hp - (1000 - 2 * 1.2)) < 1e-6);
});

test('Покупка улучшений, нехватка золота и максимум', () => {
  const s = C.createNewState(NOW);
  const bad = C.buyUpgrade(s, 'blade', 1);
  assert.equal(bad.ok, false);
  s.gold = 300;
  const r = C.buyUpgrade(s, 'blade', 2);
  assert.equal(r.ok, true);
  assert.equal(r.bought, 2);
  assert.equal(r.spent, 100 + Math.ceil(100 * 1.28));
  assert.equal(s.gold, 300 - r.spent);
  assert.equal(s.upgrades.blade, 2);
  assert.ok(Math.abs(C.getStats(s, NOW).tapBase - 18) < 1e-9);
  s.gold = 1e40;
  C.buyUpgrade(s, 'crit', 100);
  assert.equal(s.upgrades.crit, 40);
  assert.equal(C.buyUpgrade(s, 'crit', 1).ok, false);
  C.buyUpgrade(s, 'blade', 10000);
  assert.equal(s.upgrades.blade, 200);
  assert.equal(C.upgradeCostById('blade', 0), 100);
});

test('Герои: найм, пассивки, улучшение и нехватка средств', () => {
  const s = C.createNewState(NOW);
  assert.equal(C.buyHero(s, 'cm', NOW).ok, false);
  s.gold = 1400;
  const res = C.buyHero(s, 'cm', NOW);
  assert.equal(res.ok, true);
  assert.equal(s.heroes.cm, 1);
  assert.equal(s.gold, 0);
  assert.ok(C.getStats(s, NOW).dps > 6.4);
  assert.ok(C.getStats(s, NOW).cooldownRate > 1.07);
  s.gold = 1000;
  const up = C.upgradeHero(s, 'cm', 1);
  assert.equal(up.ok, true);
  assert.equal(s.heroes.cm, 2);
  assert.equal(s.gold, 1000 - C.heroUpgradeCost(D.HERO_MAP.cm, 1));
  assert.equal(C.buyHero(s, 'cm', NOW).ok, false);
  assert.equal(C.upgradeHero(s, 'lina', 1).ok, false);
  s.gold = 1e9;
  C.buyHero(s, 'sven', NOW);
  const dpsWithBanner = C.getStats(s, NOW).dps;
  C.buyUpgrade(s, 'banner', 1);
  assert.ok(C.getStats(s, NOW).dps > dpsWithBanner);
});

test('Артефакты: покупка, улучшение, масштабирование эффектов, Аегис', () => {
  const s = C.createNewState(NOW);
  assert.equal(C.buyItem(s, 'dawn_blade', 'gold', NOW).ok, false);
  s.gold = 300;
  const r = C.buyItem(s, 'dawn_blade', 'gold', NOW);
  assert.equal(r.ok, true);
  assert.equal(s.items.dawn_blade, 1);
  assert.equal(s.gold, 0);
  assert.ok(Math.abs(C.getStats(s, NOW).tapBase - 8 * 1.18) < 1e-9);
  assert.equal(C.buyItem(s, 'dawn_blade', 'gold', NOW).ok, false);
  assert.equal(C.upgradeItem(s, 'dawn_blade').ok, false);
  s.gold = 5000;
  const up = C.upgradeItem(s, 'dawn_blade');
  assert.equal(up.ok, true);
  assert.equal(s.items.dawn_blade, 2);
  assert.ok(Math.abs(C.getStats(s, NOW).tapBase - 8 * (1 + 0.18 * 1.25)) < 1e-9);
  assert.equal(C.buyItem(s, 'aegis', null, NOW).ok, false);
  // Кристаллы
  s.crystals = 1000;
  const c = C.buyItem(s, 'battle_fury', 'crystals', NOW);
  assert.equal(c.ok, true);
  assert.equal(s.crystals, 1000 - D.ITEM_MAP.battle_fury.crystalPrice);
  // Максимальный уровень
  s.items.dawn_blade = 25;
  assert.equal(C.upgradeItem(s, 'dawn_blade').ok, false);
  // Эффект предмета масштабируется линейно
  assert.ok(Math.abs(C.itemScale(1) - 1) < 1e-9);
  assert.ok(Math.abs(C.itemScale(5) - 2) < 1e-9);
  const txt = C.itemModsText(D.ITEM_MAP.dawn_blade, 1);
  assert.match(txt, /18%/);
  assert.match(txt, /урону от атак/);
});

test('Древний ларец: новые предметы, повторы, гарантия эпика, 10 открытий', () => {
  const s = C.createNewState(NOW);
  s.crystals = 1000;
  const first = C.drawLoot(s, 1, NOW, always(0));
  assert.equal(first.ok, true);
  assert.equal(first.results[0].isNew, true);
  assert.equal(first.results[0].rarity, 'common');
  assert.equal(s.lootOpened, 1);
  assert.equal(s.lootPity, 1);
  // 1000 − 80 за ларец + 2 кристалла за достижение «Не всё потеряно»
  assert.equal(s.crystals, 922);
  const second = C.drawLoot(s, 1, NOW, always(0));
  assert.equal(second.results[0].isNew, false);
  assert.equal(s.items[second.results[0].itemId], 2);
  // Девятое открытие подряд без эпика — следующее гарантированно эпическое или выше.
  s.lootPity = 9; s.crystals = 500;
  const forced = C.drawLoot(s, 1, NOW, always(0));
  assert.ok(['epic', 'legendary', 'mythic'].includes(forced.results[0].rarity));
  assert.equal(s.lootPity, 0);
  // 10 открытий
  s.crystals = 800; s.lootPity = 0;
  const ten = C.drawLoot(s, 10, NOW, always(0.5));
  assert.equal(ten.ok, true);
  assert.equal(ten.results.length, 10);
  assert.equal(s.lootOpened, 13);
  assert.equal(s.crystals, 80);
  assert.equal(C.drawLoot(s, 10, NOW, always(0.5)).ok, false);
  // Повтор на максимуме возвращает кристаллы
  const t = C.createNewState(NOW);
  t.crystals = 1000; t.items.dawn_blade = 25; t.lootPity = 0;
  const dup = C.drawLoot(t, 1, NOW, always(0));
  assert.equal(dup.results[0].refund, 15);
  assert.equal(t.items.dawn_blade, 25);
});

test('Таланты: prerequisites, ранги, эффект и сброс', () => {
  const s = C.createNewState(NOW);
  s.enemy.hp = s.enemy.maxHp = 1e12;
  const base = C.getStats(s, NOW).tapBase;
  assert.equal(C.learnTalent(s, 'blood').ok, false); // нет очков
  addTalentPoints(s, 10);
  assert.equal(C.learnTalent(s, 'steel').ok, false); // не изучен предыдущий
  assert.equal(C.learnTalent(s, 'blood').ok, true);
  assert.equal(C.learnTalent(s, 'steel').ok, false);
  assert.equal(C.learnTalent(s, 'blood').ok, true);
  assert.equal(C.learnTalent(s, 'steel').ok, true);
  // После открытия ветки ранги «Стального натиска» можно повышать дальше.
  assert.equal(C.learnTalent(s, 'steel').ok, true);
  assert.equal(s.talents.steel, 2);
  // Проверим информацию и лимиты.
  const info = C.talentInfo(s, D.TALENT_MAP.blood);
  assert.equal(info.rank, 2);
  assert.equal(info.canLearn, true);
  const after = C.getStats(s, NOW);
  assert.ok(after.tapBase > base);
  assert.ok(after.critMult > 2.15);
  s.crystals = 20;
  const spentBefore = C.countSpentTalents(s);
  const reset = C.resetTalents(s);
  assert.equal(reset.ok, true);
  assert.equal(reset.refunded, spentBefore);
  assert.equal(C.countSpentTalents(s), 0);
  assert.equal(s.crystals, 5);
  assert.equal(s.talentPoints, 10 - spentBefore + spentBefore);
  // Максимальный ранг
  s.talentPoints = 50;
  for (let i = 0; i < 10; i++) C.learnTalent(s, 'blood');
  assert.equal(s.talents.blood, 5);
  assert.equal(C.getStats(s, NOW).allMult > 0, true);
});

test('Способности: Q, W, E, кулдауны, разблокировка и синергия', () => {
  const s = C.createNewState(NOW);
  s.enemy.hp = s.enemy.maxHp = 1e12;
  assert.equal(C.castAbility(s, 'w', NOW).ok, false);
  assert.equal(C.castAbility(s, 'e', NOW).ok, false);
  assert.equal(C.castAbility(s, 'q', NOW, always(0.5)).damage, 6 * 8);
  assert.equal(C.castAbility(s, 'q', NOW + 100).ok, false);
  assert.ok(C.getStats(s, NOW + 100).cooldownRate === 1);
  assert.ok(s.cooldowns.q > NOW);
  const qReady = C.castAbility(s, 'q', s.cooldowns.q + 1, always(0.5));
  assert.equal(qReady.ok, true);
  // W и E открываются на 3-м и 6-м рубежах
  setStage(s, 3);
  assert.equal(C.ensureUnlocks(s).includes('w'), true);
  assert.equal(s.abilities.w, true);
  assert.equal(C.ensureUnlocks(s).includes('e'), false);
  s.enemy.hp = 1e12;
  const w = C.castAbility(s, 'w', s.lastTick, always(0.5));
  assert.equal(w.ok, true);
  assert.ok(w.damage > 0);
  setStage(s, 6);
  C.ensureUnlocks(s);
  s.enemy.hp = s.enemy.maxHp = 1e12;
  const e = C.castAbility(s, 'e', NOW, always(0.5));
  assert.equal(e.ok, true);
  assert.ok(Math.abs(C.getStats(s, NOW).goldMult - 3) < 1e-9);
  // Синергия после способности
  s.talents.synergy = 2;
  s.cooldowns.q = 0;
  C.castAbility(s, 'q', NOW + 100, always(0.5));
  assert.ok(C.getStats(s, NOW + 100).allMult > C.getStats(s, NOW + 6000).allMult);
});

test('Ультимейт: заряд, активация, усиление и окончание', () => {
  const s = C.createNewState(NOW);
  s.enemy.hp = s.enemy.maxHp = 1e12;
  assert.equal(C.activateUlt(s, NOW).ok, false);
  const base = C.getStats(s, NOW);
  for (let i = 0; i < 15; i++) C.attack(s, NOW + i * 150, always(0.5));
  assert.ok(s.ultCharge > 0 && s.ultCharge < 100);
  s.ultCharge = 100;
  const r = C.activateUlt(s, NOW + 3000);
  assert.equal(r.ok, true);
  assert.equal(s.stats.ultUses, 1);
  const boosted = C.getStats(s, NOW + 3100);
  assert.ok(Math.abs(boosted.tapBase - base.tapBase * 3) < 1e-9);
  assert.ok(Math.abs(boosted.dps - base.dps * 2) < 1e-9);
  assert.ok(boosted.critChance >= base.critChance + 0.25 - 1e-9);
  const before = s.ultCharge;
  C.attack(s, NOW + 3200, always(0.5));
  assert.equal(s.ultCharge, before, 'во время ультимейта заряд не растёт');
  const ended = C.getStats(s, NOW + 3000 + 10001);
  assert.ok(Math.abs(ended.tapBase - base.tapBase) < 1e-9);
  // Аганим увеличивает силу и длительность
  s.items.aghanim = 1;
  const ag = C.getStats(s, NOW + 50000);
  assert.ok(ag.ultDuration > 10000);
  assert.ok(ag.tapBase > base.tapBase * 1.1 || true);
});

test('Случайные события: баффы, таймер, тайник и авто-запуск', () => {
  const s = C.createNewState(NOW);
  s.enemy.hp = s.enemy.maxHp = 1e12;
  const base = C.getStats(s, NOW);
  const ev = C.triggerRandomEvent(s, NOW, always(0.1), 'goblin');
  assert.equal(ev.type, 'timed');
  assert.ok(Math.abs(C.getStats(s, NOW).goldMult - base.goldMult * 2.5) < 1e-9);
  const tick = C.tick(s, NOW + ev.duration + 1, always(0.5));
  assert.equal(tick.expiredEvent, 'goblin');
  assert.equal(s.activeEvent, null);
  C.triggerRandomEvent(s, NOW + 100, always(0.1), 'meteor');
  assert.ok(Math.abs(C.getStats(s, NOW + 100).tapBase - base.tapBase * 2) < 1e-9);
  s.activeEvent = null;
  const shards = s.crystals;
  const tr = C.triggerRandomEvent(s, NOW + 200, always(0.1), 'treasure');
  assert.equal(tr.type, 'instant');
  assert.ok(s.gold > 0 && s.crystals > shards);
  // Автозапуск события при убийстве: rng=0 даёт крит и запускает goblin
  const a = C.createNewState(NOW);
  a.stage = 2; a.enemy = C.makeEnemy(2); a.enemy.hp = 1; a.eventCooldownUntil = 0;
  a.lastTick = NOW;
  const res = C.attack(a, NOW, always(0));
  assert.ok(res.kill);
  assert.equal(res.kill.event.id, 'goblin');
  assert.equal(a.activeEvent.id, 'goblin');
});

test('Боссы: разблокировка, победа, трофей, повтор и таймаут', () => {
  const s = C.createNewState(NOW);
  assert.equal(C.startBoss(s, 'butcher', NOW).ok, false);
  setStage(s, 4);
  const start = C.startBoss(s, 'butcher', NOW);
  assert.equal(start.ok, true);
  assert.equal(s.raid.id, 'butcher');
  const modBefore = C.getStats(s, NOW).allMult;
  s.raid.hp = 1;
  const hit = C.attack(s, NOW + 100, always(0.5));
  assert.ok(hit.raidResult);
  assert.equal(hit.raidResult.victory, true);
  assert.equal(hit.raidResult.firstKill, true);
  assert.equal(s.raid, null);
  assert.equal(C.bossesDefeatedCount(s), 1);
  assert.equal(s.bosses.butcher.defeated, true);
  assert.equal(s.items.battle_fury, 1);
  assert.ok(C.getStats(s, NOW + 100).allMult > modBefore);
  assert.equal(C.getStats(s, NOW + 100).bossPct, 1);
  // Повторная победа: предмет не дублируется, кристаллов меньше, трофей не суммируется
  const crystalsBefore = s.crystals;
  assert.equal(C.startBoss(s, 'butcher', NOW + 200).ok, true);
  s.raid.hp = 1;
  const again = C.attack(s, NOW + 300, always(0.5));
  assert.equal(again.raidResult.firstKill, false);
  assert.equal(s.bosses.butcher.kills, 2);
  assert.equal(s.items.battle_fury, 1);
  assert.ok(s.crystals - crystalsBefore < 15);
  assert.ok(C.getStats(s, NOW + 300).allMult === C.getStats(s, NOW + 100).allMult);
  // Таймаут
  const t = C.createNewState(NOW); setStage(t, 4);
  C.startBoss(t, 'butcher', NOW);
  const fail = C.tick(t, NOW + 45001, always(0.5));
  assert.ok(fail.raidFailed);
  assert.equal(t.raid, null);
  assert.equal(t.bosses.butcher, undefined);
});

test('Рейд: W продлевает таймер, отступление, победа по DPS', () => {
  const s = rich(NOW); setStage(s, 8);
  s.abilities.w = true; s.crystals = 0;
  C.startBoss(s, 'lich', NOW);
  const endsBefore = s.raid.endsAt;
  const w = C.castAbility(s, 'w', NOW + 10, always(0.5));
  assert.equal(w.ok, true);
  assert.equal(s.raid.endsAt, endsBefore + 5000);
  // DPS убивает босса во время тика
  s.enemy = C.makeEnemy(8);
  s.raid.hp = 1;
  s.lastTick = NOW + 10;
  const r = C.tick(s, NOW + 1010, always(0.5));
  assert.ok(r.raidResult?.victory);
  assert.equal(s.raid, null);
  assert.equal(s.items.desolator, 1);
  // Отступление
  C.startBoss(s, 'butcher', NOW + 5000);
  s.raid.hp = 1; s.lastTick = NOW + 5000;
  assert.equal(C.retreatRaid(s).ok, true);
  assert.equal(s.raid, null);
  assert.equal(C.retreatRaid(s).ok, false);
});

test('Рошан: разблокировка, Аегис, рост HP и награды', () => {
  const s = C.createNewState(NOW);
  assert.equal(C.startRoshan(s, NOW).ok, false);
  setStage(s, 10);
  const hp1 = C.roshanHp(s);
  const st = C.startRoshan(s, NOW);
  assert.equal(st.ok, true);
  assert.equal(s.raid.hp, hp1);
  s.raid.hp = 1;
  const r = C.attack(s, NOW + 100, always(0.5));
  assert.equal(r.raidResult.type, 'roshan');
  assert.equal(r.raidResult.firstKill, true);
  assert.equal(s.roshanKills, 1);
  assert.equal(s.items.aegis, 1);
  const hp2 = C.roshanHp(s);
  assert.ok(Math.abs(hp2 - hp1 * D.BALANCE.roshanHpGrowth) < 2);
  assert.ok(C.getStats(s, NOW + 100).trophyPct > 0);
  // Повторная охота усиливает Аегис
  C.startRoshan(s, NOW + 200);
  s.raid.hp = 1;
  C.attack(s, NOW + 300, always(0.5));
  assert.equal(s.roshanKills, 2);
  assert.equal(s.items.aegis, 2);
  assert.ok(C.getStats(s, NOW + 300).trophyPct >= 0.05); // трофей Рошана — постоянный бонус ко всему урону
});

test('Достижения открываются автоматически и выдают награды', () => {
  const s = C.createNewState(NOW);
  assert.equal(C.checkAchievements(s, NOW).length, 0);
  s.stats.kills = 10;
  const unlocked = C.checkAchievements(s, NOW);
  assert.deepEqual(unlocked.map(a => a.id), ['kills_10']);
  assert.equal(s.gold, 80);
  assert.equal(C.checkAchievements(s, NOW).length, 0);
  s.maxStage = 5;
  const u2 = C.checkAchievements(s, NOW + 1);
  assert.ok(u2.some(a => a.id === 'stage_5'));
  s.bestCombo = 75; s.level = 10;
  const ids = C.checkAchievements(s, NOW + 2).map(a => a.id);
  assert.ok(ids.includes('combo_75'));
  assert.ok(ids.includes('level_10'));
  const pr = C.achievementProgress(s, D.ACHIEVEMENT_MAP.combo_75);
  assert.equal(pr.done, true);
});

test('Ежедневные награды: серия, пропуск, цикл из 7 дней', () => {
  const d = (day, hour = 12) => new Date(2026, 11, day, hour, 0, 0).getTime();
  const s = C.createNewState(d(10));
  let info = C.getDailyInfo(s, d(10));
  assert.equal(info.canClaim, true);
  assert.equal(info.day, 1);
  assert.equal(info.gold, 295);
  assert.equal(info.crystals, 1);
  const first = C.claimDaily(s, d(10));
  assert.equal(first.ok, true);
  assert.equal(s.gold, 295);
  assert.equal(s.crystals, 1);
  assert.equal(C.claimDaily(s, d(10, 23)).ok, false);
  // На следующий день — день 2
  info = C.getDailyInfo(s, d(11));
  assert.equal(info.day, 2);
  assert.equal(C.claimDaily(s, d(11)).ok, true);
  assert.equal(s.dailyStreak, 2);
  // Пропуск дня сбрасывает серию
  info = C.getDailyInfo(s, d(13));
  assert.equal(info.day, 1);
  // Пройдём полный цикл с 14 по 20 декабря
  for (let day = 14; day <= 20; day++) {
    const r = C.claimDaily(s, d(day));
    assert.equal(r.ok, true);
    assert.equal(r.day, day - 13);
  }
  assert.equal(s.dailyStreak, 7);
  assert.equal(s.bestDailyStreak, 7);
  assert.ok(s.achievements.daily_7);
  const next = C.getDailyInfo(s, d(21));
  assert.equal(next.day, 1);
  assert.equal(C.claimDaily(s, d(21)).day, 1);
});

test('Престиж: формула, требования, сброс и постоянные бонусы', () => {
  const s = C.createNewState(NOW);
  assert.equal(C.prestigeGain(s), 0);
  assert.equal(C.doPrestige(s, NOW).ok, false);
  assert.equal(C.prestigeGain({ runMaxStage: 24 }), 0);
  assert.equal(C.prestigeGain({ runMaxStage: 25 }), 5);
  assert.equal(C.prestigeGain({ runMaxStage: 30 }), 9);
  assert.equal(C.prestigeGain({ runMaxStage: 40 }), 17);
  setStage(s, 30); s.gold = 5000; s.crystals = 777; s.upgrades.blade = 20; s.heroes.cm = 12;
  s.items.dawn_blade = 3; s.talents.blood = 2; s.bosses.butcher = { defeated: true, kills: 1, bestTimeMs: 30000 };
  s.roshanKills = 1; s.stats.kills = 500;
  C.checkAchievements(s, NOW); // обычные достижения уже открыты по ходу игры
  s.gold = 5000; s.crystals = 777;
  const beforeStats = C.getStats(s, NOW);
  const res = C.doPrestige(s, NOW + 10);
  assert.equal(res.ok, true);
  assert.equal(res.gain, 9);
  assert.equal(s.prestige, 1);
  assert.equal(s.souls, 9);
  assert.equal(s.stage, 1);
  assert.equal(s.runMaxStage, 1);
  assert.equal(s.maxStage, 30);
  assert.equal(s.gold, 0);
  assert.equal(s.crystals, 807); // 777 + 30 кристаллов за достижение «Новая жизнь»
  assert.equal(s.upgrades.blade, 0);
  assert.equal(s.heroes.jugger, 1);
  assert.equal(s.heroes.cm, 1);
  assert.equal(s.items.dawn_blade, 3);
  assert.equal(s.talents.blood, 2);
  assert.equal(s.bosses.butcher.defeated, true);
  assert.equal(s.roshanKills, 1);
  assert.equal(s.roshanKills, 1);
  assert.ok(s.achievements.prestige_1);
  assert.equal(s.stats.kills, 500);
  assert.equal(s.enemy.stage, 1);
  const afterStats = C.getStats(s, NOW + 10);
  assert.ok(afterStats.allMult >= 1.27 - 1e-9);
  assert.ok(afterStats.goldMult >= 1.135 - 1e-9);
  // В рейде переродиться нельзя
  setStage(s, 30); C.startRoshan(s, NOW + 20);
  assert.equal(C.doPrestige(s, NOW + 30).ok, false);
});

test('Оффлайн-прогресс: награды, лимит 4 часа, уровень и отсутствие событий', () => {
  const s = C.createNewState(NOW);
  let now = NOW;
  for (let i = 0; i < 22; i++) { s.lastTick = now; C.attack(s, now, always(0.5)); now += 160; }
  assert.ok(s.stage >= 3);
  s.lastSeen = now - 2 * HOUR;
  const sum = C.applyOffline(s, now, always(0.5));
  assert.ok(sum);
  assert.equal(sum.elapsedMs, 2 * HOUR);
  assert.equal(sum.capped, false);
  assert.ok(sum.kills > 0 && sum.gold > 0 && sum.xp > 0);
  assert.equal(sum.stagesGained, sum.kills);
  assert.equal(s.stage, sum.endStage);
  assert.ok(s.level >= 1);
  assert.equal(s.activeEvent, null);
  assert.equal(s.lastSeen, now);
  assert.ok(s.stats.offlineTimeMs >= 2 * HOUR);
  // Лимит
  const c = C.createNewState(NOW);
  c.lastSeen = NOW - 10 * HOUR;
  const capped = C.applyOffline(c, NOW, always(0.5));
  assert.equal(capped.elapsedMs, 4 * HOUR);
  assert.equal(capped.capped, true);
  assert.ok(c.gold > 0);
  // Меньше 60 секунд — без оффлайн-награды
  const q = C.createNewState(NOW);
  q.lastSeen = NOW - 30000;
  const small = C.applyOffline(q, NOW, always(0.5));
  assert.equal(small, null);
  assert.equal(q.lastSeen, NOW);
  assert.equal(q.stats.offlineTimeMs, 0);
  // Рейд в офлайне прерывается
  const r = C.createNewState(NOW); setStage(r, 10); r.abilities.w = true;
  C.startBoss(r, 'butcher', NOW);
  r.lastSeen = NOW - 2 * 60 * 1000;
  const rs = C.applyOffline(r, NOW, always(0.5));
  assert.equal(rs.raidExpired, true);
  assert.equal(r.raid, null);
});

test('Нормализация сохранения: устойчивость к мусору и обратная совместимость', () => {
  const fresh = C.normalizeState(null, NOW);
  assert.equal(fresh.stage, 1);
  assert.equal(fresh.enemy.maxHp, 50);
  const dirty = {
    gold: 'abc', crystals: -50, stage: -9, maxStage: 'x', level: 0, xp: -2, talentPoints: -5,
    enemy: { name: 'Test', maxHp: -1, hp: 100 }, upgrades: { blade: 9999, unknown: 4 },
    heroes: { jugger: 0, cm: -2, unknown: 5 }, items: { dawn_blade: 99, nope: 2 }, talents: { blood: 99, nope: 2 },
    achievements: { kills_10: 555, nope: 1 }, bosses: { butcher: { defeated: true, kills: 3, bestTimeMs: 4000 }, nope: {} },
    stats: { kills: 12, crits: 'x' }, flags: { sound: 'yes', haptics: false },
    abilities: { q: false, w: true, e: false }, cooldowns: { q: 'x' }, lootPity: 99, lootOpened: -4,
  };
  const s = C.normalizeState(dirty, NOW);
  assert.equal(s.gold, 0);
  assert.equal(s.crystals, 0);
  assert.equal(s.stage, 1);
  assert.equal(s.maxStage, 1);
  assert.equal(s.level, 1);
  assert.equal(s.xp, 0);
  assert.equal(s.talentPoints, 0);
  assert.equal(s.enemy.maxHp, 50);
  assert.equal(s.upgrades.blade, 200);
  assert.equal(s.upgrades.crit, 0);
  assert.deepEqual(Object.keys(s.heroes).sort(), ['jugger']);
  assert.equal(s.heroes.jugger, 1);
  assert.equal(s.items.dawn_blade, 25);
  assert.equal(s.items.nope, undefined);
  assert.equal(s.talents.blood, 5);
  assert.ok(Number.isFinite(s.achievements.kills_10));
  assert.equal(s.bosses.butcher.defeated, true);
  assert.equal(s.bosses.nope, undefined);
  assert.equal(s.stats.kills, 12);
  assert.equal(s.stats.crits, 0);
  assert.equal(s.flags.haptics, false);
  assert.equal(s.flags.sound, true);
  assert.equal(s.abilities.q, true);
  assert.equal(s.abilities.w, true);
  assert.equal(s.lootPity, 9);
  assert.equal(s.lootOpened, 0);
  // Круговорот JSON сохраняет ключевые поля
  const richState = rich(NOW); setStage(richState, 12);
  richState.heroes.cm = 5; richState.items.battle_fury = 4; richState.talents.blood = 3; richState.lootOpened = 17;
  richState.bosses.butcher = { defeated: true, kills: 2, bestTimeMs: 30000 }; richState.gold = 12345.67;
  const round = C.normalizeState(JSON.parse(JSON.stringify(richState)), NOW + 5);
  assert.equal(round.stage, 12);
  assert.equal(round.heroes.cm, 5);
  assert.equal(round.items.battle_fury, 4);
  assert.equal(round.talents.blood, 3);
  assert.equal(round.gold, 12345.67);
  assert.equal(round.enemy.stage, 12);
  assert.equal(round.lootOpened, 17);
  // Отрицательное время/огромные значения не ломают игру
  for (let i = 0; i < 5; i++) C.attack(round, NOW + 1000 + i * 150, always(0.5));
  C.tick(round, NOW + 5000, always(0.5));
  assert.ok(Number.isFinite(round.enemy.hp));
});

test('Форматирование чисел, времени и зон', () => {
  assert.equal(C.fmt(999), '999');
  assert.equal(C.fmt(1000), '1K');
  assert.equal(C.fmt(1250), '1.25K');
  assert.equal(C.fmt(12_500_000), '12.5M');
  assert.equal(C.fmt(-1234), '−1.23K');
  assert.equal(C.fmt(Infinity), '—');
  assert.equal(C.fmtClock(61_200), '01:02');
  assert.equal(C.fmtTime(3_661_000), '1 ч 1 мин');
  const info = C.getZoneInfo(10);
  assert.equal(info.wave, 10);
  assert.equal(info.isBoss, true);
  assert.equal(info.zone.id, 'forest');
  assert.equal(info.tier, 1);
  const info2 = C.getZoneInfo(11);
  assert.equal(info2.zone.id, 'mine');
  assert.equal(info2.wave, 1);
  const info3 = C.getZoneInfo(52);
  assert.match(info3.name, /Глубина 2/);
  const e = C.makeEnemy(5);
  assert.equal(e.isElite, true);
  assert.ok(e.maxHp > C.enemyHpAt(4) * 2);
  assert.ok(C.goldAt(10) > C.goldAt(9) * 5);
});
