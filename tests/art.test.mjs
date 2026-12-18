// Проверки оригинальной векторной графики: все сущности должны получать валидный SVG.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../js/art.js';
import * as D from '../js/data.js';

const validSvg = (svg, label) => {
  assert.equal(typeof svg, 'string', `${label}: не строка`);
  assert.ok(svg.startsWith('<svg'), `${label}: нет открывающего svg`);
  assert.ok(svg.endsWith('</svg>'), `${label}: нет закрывающего svg`);
  assert.ok(!svg.includes('undefined'), `${label}: undefined в разметке`);
  assert.ok(!svg.includes('NaN'), `${label}: NaN в разметке`);
  assert.ok(svg.length > 300, `${label}: подозрительно короткий SVG`);
};

test('Портреты всех 12 героев — валидный SVG', () => {
  for (const hero of D.HEROES) validSvg(A.heroArt(hero.id), `hero:${hero.id}`);
  const ids = D.HEROES.map(h => A.heroArt(h.id).match(/id="([^"]+)"/)?.[1]);
  assert.equal(new Set(ids).size, D.HEROES.length, 'уникальные ID градиентов');
});

test('Противники, боссы и Рошан — валидный SVG', () => {
  const kinds = new Set(D.ZONES.map(z => z.enemyArt));
  for (const b of D.BOSSES) kinds.add(b.art);
  kinds.add(D.ROSHAN.art);
  for (const kind of kinds) validSvg(A.enemyArt(kind), `enemy:${kind}`);
  assert.ok(kinds.has('dragon'), 'у Древнего Вирма собственный дракон');
});

test('Все 18 артефактов и сундук — валидный SVG', () => {
  for (const item of D.ITEMS) validSvg(A.itemArt(item.id), `item:${item.id}`);
  validSvg(A.lootChestArt(), 'chest');
});

test('Фоны пяти локаций и иконка приложения — валидный SVG', () => {
  for (const zone of D.ZONES) validSvg(A.arenaBackdrop(zone.id), `zone:${zone.id}`);
  validSvg(A.brandMark(), 'brand');
  validSvg(A.arenaBackdrop('unknown-zone'), 'zone:fallback');
});

test('Иконки интерфейса: используемые в данных имена существуют', () => {
  const fallback = A.icon('__definitely_missing__');
  const names = new Set();
  for (const u of D.UPGRADES) names.add(u.icon);
  for (const t of D.TALENTS) names.add(t.icon);
  for (const b of Object.values(D.TALENT_BRANCHES)) names.add(b.icon);
  for (const a of D.ACHIEVEMENTS) names.add(a.icon);
  for (const r of D.DAILY_REWARDS) names.add(r.icon);
  for (const e of Object.values(D.EVENTS)) names.add(e.icon);
  for (const a of Object.values(D.ABILITIES)) names.add(a.icon);
  for (const name of names) {
    if (name === 'gem') continue; // 'gem' — одновременно запасная иконка
    assert.notEqual(A.icon(name), fallback, `нет иконки: ${name}`);
  }
});
