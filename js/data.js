// Dota Clicker — игровые данные и конфигурация баланса.
// Все тексты и арт оригинальные; проект не связан с Valve Corporation.

export const SAVE_KEY = 'dota-clicker-save-v1';
export const SAVE_VERSION = 1;

export const BALANCE = {
  offlineCapMs: 4 * 60 * 60 * 1000,
  offlineMinMs: 60 * 1000,
  comboWindowMs: 2400,
  comboPerStack: 0.015,
  holdIntervalMs: 150,
  baseTap: 8,
  bladePerLevel: 5,
  heroBaseDps: 2,
  heroDpsGrowth: 1.12,
  heroCostGrowth: 1.2,
  critCap: 0.9,
  eventChance: 0.055,
  eventCooldownMs: 32000,
  lootCost: 80,
  lootCost10: 720,
  lootPityLimit: 10,
  itemMaxLevel: 25,
  itemLevelScale: 0.25,
  talentResetCost: 15,
  prestigeStage: 25,
  ultGainPerTap: 0.45,
  ultGainPerKill: 3,
  ultGainPerSecond: 0.15,
  // Темпы роста врагов и наград. Меняются при балансировке; стартовые значения фиксированы.
  enemyHpGrowth: 1.25,
  enemyHpLinear: 0.012,
  goldGrowth: 1.16,
  goldLinear: 0.008,
  xpGrowth: 1.135,
  xpLinear: 0.006,
  roshanHpGrowth: 2.2,
};

export const ZONES = [
  {
    id: 'forest', name: 'Леса Аванпоста', tag: 'Сумеречный лес', enemyArt: 'ghoul',
    enemies: ['Крип-падальщик', 'Лесной упырь', 'Гнилой древень', 'Теневой волк'],
    bossName: 'Древень-прародитель', accent: '#8ed39a', sky: '#13251f',
  },
  {
    id: 'mine', name: 'Пепельные рудники', tag: 'Раскалённые штольни', enemyArt: 'golem',
    enemies: ['Каменный голем', 'Огнерождённый бес', 'Рудный тролль', 'Лавовый пёс'],
    bossName: 'Магматический колосс', accent: '#ff9c5e', sky: '#2a1713',
  },
  {
    id: 'swamp', name: 'Мёртвые топи', tag: 'Проклятые болота', enemyArt: 'wraith',
    enemies: ['Утопленник', 'Костяной жрец', 'Болотная тварь', 'Могильный паук'],
    bossName: 'Пастырь душ', accent: '#69e0b7', sky: '#112421',
  },
  {
    id: 'ice', name: 'Ледяная бездна', tag: 'Стылые пустоши', enemyArt: 'yeti',
    enemies: ['Морозный гоблин', 'Ледяной упырь', 'Полярный йети', 'Снежный вихрь'],
    bossName: 'Йети-король', accent: '#87d8ff', sky: '#10203a',
  },
  {
    id: 'hell', name: 'Пылающий разлом', tag: 'Врата Преисподней', enemyArt: 'demon',
    enemies: ['Обугленный демон', 'Адская гончая', 'Древний дракон', 'Пепельный страж'],
    bossName: 'Ифрит-владыка', accent: '#ff7858', sky: '#2b1015',
  },
];

export const RARITIES = {
  common: { label: 'Обычный', color: '#b8c2ce', soft: 'rgba(184,194,206,.14)' },
  rare: { label: 'Редкий', color: '#62aaff', soft: 'rgba(98,170,255,.15)' },
  epic: { label: 'Эпический', color: '#bd85ff', soft: 'rgba(189,133,255,.16)' },
  legendary: { label: 'Легендарный', color: '#ffb653', soft: 'rgba(255,182,83,.17)' },
  mythic: { label: 'Мифический', color: '#ff7468', soft: 'rgba(255,116,104,.17)' },
};

export const HERO_RARITY = {
  jugger: 'rare', cm: 'rare', lina: 'epic', sven: 'epic', pa: 'epic', invoker: 'legendary',
  drow: 'legendary', axe: 'legendary', zeus: 'legendary', void: 'mythic', qop: 'mythic', es: 'mythic',
};

export const HEROES = [
  {
    id: 'jugger', name: 'Джаггернаут', epithet: 'Страж Маски', role: 'Клинок', accent: '#ff8c4a',
    cost: 0, costBase: 88, baseDps: 2, passive: { critMult: 0.15 },
    passiveText: '+15% к критическому урону', lore: 'Его маска не знает сомнений, а клинок — пощады.',
  },
  {
    id: 'cm', name: 'Кристальная Дева', epithet: 'Дочь Зимы', role: 'Магия', accent: '#7be8ff',
    cost: 1400, costBase: 120, baseDps: 4.5, passive: { cooldownPct: 0.08 },
    passiveText: '+8% к скорости перезарядки', lore: 'Стужа из северных пиков замораживает время.',
  },
  {
    id: 'lina', name: 'Лина', epithet: 'Пламенная Пряха', role: 'Магия', accent: '#ff613c',
    cost: 3600, costBase: 168, baseDps: 9, passive: { abilityPct: 0.15 },
    passiveText: '+15% к урону способностей', lore: 'Огонь слушается её настроения. Обычно — разрушительного.',
  },
  {
    id: 'sven', name: 'Свен', epithet: 'Клинок Рока', role: 'Страж', accent: '#6aa6ff',
    cost: 9600, costBase: 232, baseDps: 20, passive: { dpsPct: 0.10 },
    passiveText: '+10% к урону героев', lore: 'Последний из рыцарей, чья верность крепче стали.',
  },
  {
    id: 'pa', name: 'Ассасин', epithet: 'Тень Смерти', role: 'Убийца', accent: '#b488ff',
    cost: 24000, costBase: 312, baseDps: 42, passive: { critChance: 0.04 },
    passiveText: '+4% к шансу критического удара', lore: 'Ты не услышишь шагов. Только тишину после.',
  },
  {
    id: 'invoker', name: 'Инвокер', epithet: 'Маг Крови', role: 'Магия', accent: '#daa9ff',
    cost: 60000, costBase: 420, baseDps: 85, passive: { abilityPct: 0.15 },
    passiveText: '+15% к урону способностей', lore: 'Три стихии, десятки заклинаний и одно бесконечное высокомерие.',
  },
  {
    id: 'drow', name: 'Тёмная Лучница', epithet: 'Лесная Тень', role: 'Стрелок', accent: '#91b4ff',
    cost: 140000, costBase: 540, baseDps: 170, passive: { dpsPct: 0.12 },
    passiveText: '+12% к урону героев', lore: 'Её стрела находит цель раньше, чем ты успеешь вдохнуть.',
  },
  {
    id: 'axe', name: 'Акс', epithet: 'Вождь Красного Когтя', role: 'Воин', accent: '#ff5a4f',
    cost: 320000, costBase: 700, baseDps: 330, passive: { tapPct: 0.15 },
    passiveText: '+15% к урону от атак', lore: 'Акс не ищет славы. Акс приходит за ней сам.',
  },
  {
    id: 'zeus', name: 'Зевс', epithet: 'Гнев Небес', role: 'Магия', accent: '#8fdcff',
    cost: 720000, costBase: 900, baseDps: 640, passive: { critChance: 0.05 },
    passiveText: '+5% к шансу критического удара', lore: 'Гром — это лишь его способ поздороваться.',
  },
  {
    id: 'void', name: 'Безликий', epithet: 'Владыка Времени', role: 'Магия', accent: '#c68cff',
    cost: 1600000, costBase: 1160, baseDps: 1250, passive: { ultChargePct: 0.20 },
    passiveText: '+20% к скорости заряда ультимейта', lore: 'Для него прошлое, настоящее и будущее — лишь одна песчинка.',
  },
  {
    id: 'qop', name: 'Королева Боли', epithet: 'Шёпот Бездны', role: 'Убийца', accent: '#ff6dbb',
    cost: 3400000, costBase: 1480, baseDps: 2400, passive: { goldPct: 0.15 },
    passiveText: '+15% к получаемому золоту', lore: 'Каждый её триумф оплачен чьей-то агонией.',
  },
  {
    id: 'es', name: 'Земетряс', epithet: 'Дух Земли', role: 'Страж', accent: '#e6b46c',
    cost: 7200000, costBase: 1880, baseDps: 4700, passive: { bossPct: 0.25 },
    passiveText: '+25% к урону по боссам и элите', lore: 'Когда он поднимает тотем, горы предпочитают поклониться.',
  },
];

export const UPGRADES = [
  {
    id: 'blade', name: 'Заточка клинка', desc: 'Каждая атака становится сильнее.', icon: 'blade',
    baseCost: 100, growth: 1.28, max: 200, valueText: l => `+${l * BALANCE.bladePerLevel} к базовому урону атаки`,
  },
  {
    id: 'banner', name: 'Знамя легиона', desc: 'Вдохновляет всех нанятых героев.', icon: 'banner',
    baseCost: 160, growth: 1.29, max: 100, valueText: l => `+${l * 8}% к урону героев`,
  },
  {
    id: 'crit', name: 'Точный удар', desc: 'Чаще достигайте уязвимых мест.', icon: 'target',
    baseCost: 280, growth: 1.34, max: 40, valueText: l => `+${l}% к шансу критического удара`,
  },
  {
    id: 'critdmg', name: 'Сокрушение', desc: 'Критические удары бьют больнее.', icon: 'burst',
    baseCost: 380, growth: 1.36, max: 80, valueText: l => `+${l * 15}% к силе крита`,
  },
  {
    id: 'combo', name: 'Боевой ритм', desc: 'Серия атак держится дольше и растёт выше.', icon: 'rhythm',
    baseCost: 320, growth: 1.32, max: 100, valueText: l => `+${l * 2} к максимуму комбо`,
  },
  {
    id: 'gold', name: 'Военная казна', desc: 'Каждая победа приносит больше золота.', icon: 'coins',
    baseCost: 360, growth: 1.33, max: 100, valueText: l => `+${l * 10}% к получаемому золоту`,
  },
  {
    id: 'xp', name: 'Летопись героев', desc: 'Опыт за врагов растёт быстрее.', icon: 'book',
    baseCost: 320, growth: 1.33, max: 100, valueText: l => `+${l * 10}% к получаемому опыту`,
  },
  {
    id: 'cooldown', name: 'Часовая башня', desc: 'Способности восстанавливаются быстрее.', icon: 'clock',
    baseCost: 560, growth: 1.42, max: 16, valueText: l => `+${(l * 2.5).toFixed(1)}% к скорости перезарядки`,
  },
  {
    id: 'luck', name: 'Талисман удачи', desc: 'Боссы и события щедрее делятся кристаллами.', icon: 'clover',
    baseCost: 720, growth: 1.4, max: 50, valueText: l => `+${l * 8}% к получаемым кристаллам`,
  },
];

export const TALENT_BRANCHES = {
  war: { name: 'Война', subtitle: 'Путь клинка', icon: 'sword', color: '#ff855f' },
  arcane: { name: 'Тайна', subtitle: 'Путь магии', icon: 'sparkles', color: '#9d8cff' },
  fate: { name: 'Судьба', subtitle: 'Путь удачи', icon: 'star', color: '#f3c560' },
};

export const TALENTS = [
  {
    id: 'blood', branch: 'war', tier: 1, name: 'Жажда крови', icon: 'drop', max: 5,
    desc: '+8% к урону от атак за каждый ранг.',
  },
  {
    id: 'steel', branch: 'war', tier: 2, name: 'Стальной натиск', icon: 'steel', max: 4,
    desc: '+0.10 к множителю критического урона за ранг.',
  },
  {
    id: 'slayer', branch: 'war', tier: 3, name: 'Убийца гигантов', icon: 'crown', max: 3,
    desc: '+10% к урону по боссам, элите и рейдовым целям за ранг.',
  },
  {
    id: 'dance', branch: 'war', tier: 4, name: 'Танец клинков', icon: 'dance', max: 2,
    desc: '+15% к урону атак при максимальной серии за ранг.',
  },
  {
    id: 'flow', branch: 'arcane', tier: 1, name: 'Поток маны', icon: 'orb', max: 5,
    desc: '+8% к урону героев за каждый ранг.',
  },
  {
    id: 'echo', branch: 'arcane', tier: 2, name: 'Эхо заклинаний', icon: 'echo', max: 4,
    desc: '+8% к урону способностей за ранг.',
  },
  {
    id: 'time', branch: 'arcane', tier: 3, name: 'Хрономантия', icon: 'hourglass', max: 3,
    desc: '+5% к скорости перезарядки способностей за ранг.',
  },
  {
    id: 'synergy', branch: 'arcane', tier: 4, name: 'Синергия', icon: 'sparkles', max: 2,
    desc: 'После применения способности: +10% ко всему урону на 5 сек. за ранг.',
  },
  {
    id: 'greed', branch: 'fate', tier: 1, name: 'Золотая жила', icon: 'coin', max: 5,
    desc: '+10% к получаемому золоту за каждый ранг.',
  },
  {
    id: 'fortune', branch: 'fate', tier: 2, name: 'Удача искателя', icon: 'clover', max: 4,
    desc: '+10% к получаемым кристаллам за ранг.',
  },
  {
    id: 'wisdom', branch: 'fate', tier: 3, name: 'Вдохновение', icon: 'book', max: 3,
    desc: '+15% к получаемому опыту за ранг.',
  },
  {
    id: 'chosen', branch: 'fate', tier: 4, name: 'Избранник судьбы', icon: 'star', max: 2,
    desc: '+2% к шансу критического удара за ранг.',
  },
];

export const ITEMS = [
  {
    id: 'dawn_blade', name: 'Клинок рассвета', subtitle: 'Dawn Blade', rarity: 'common', accent: '#ffd079',
    mods: { tapPct: 0.18 }, priceGold: 300, crystalPrice: 60, upgradeBase: 140,
    lore: 'В его гранях застыл первый луч солнца.',
  },
  {
    id: 'titan_gauntlet', name: 'Рука титана', subtitle: 'Titan Gauntlet', rarity: 'common', accent: '#8fc7ff',
    mods: { dpsPct: 0.15 }, priceGold: 500, crystalPrice: 80, upgradeBase: 220,
    lore: 'Тяжесть, достойная нести судьбу мира.',
  },
  {
    id: 'wind_boots', name: 'Сапоги ветра', subtitle: 'Wind Boots', rarity: 'rare', accent: '#7de6cf',
    mods: { cooldownPct: 0.08 }, priceGold: 1200, crystalPrice: 130, upgradeBase: 500,
    lore: 'Шаг — и ты уже на другом конце поля боя.',
  },
  {
    id: 'greed_medal', name: 'Медальон алчности', subtitle: 'Greed Medal', rarity: 'rare', accent: '#ffd15c',
    mods: { goldPct: 0.2 }, priceGold: 1700, crystalPrice: 160, upgradeBase: 680,
    lore: 'Жадность — не порок, если уметь её тратить.',
  },
  {
    id: 'blood_ruby', name: 'Кровавый самоцвет', subtitle: 'Blood Ruby', rarity: 'epic', accent: '#ff5770',
    mods: { allPct: 0.12 }, priceGold: 4500, crystalPrice: 260, upgradeBase: 1800,
    lore: 'Капля вечного пламени, оправленная в древнее золото.',
  },
  {
    id: 'battle_fury', name: 'Ярость битвы', subtitle: 'Battle Fury', rarity: 'epic', accent: '#ff7748',
    mods: { tapPct: 0.35, critChance: 0.02 }, crystalPrice: 300, upgradeBase: 2200,
    lore: 'Один взмах рассекает и броню, и толпу.',
  },
  {
    id: 'desolator', name: 'Опустошитель', subtitle: 'Desolator', rarity: 'epic', accent: '#c076ff',
    mods: { tapPct: 0.22, bossPct: 0.15 }, crystalPrice: 320, upgradeBase: 2400,
    lore: 'Там, где прошёл его луч, не остаётся ничего живого.',
  },
  {
    id: 'midas', name: 'Перчатка Мидаса', subtitle: 'Hand of Midas', rarity: 'epic', accent: '#ffd15e',
    mods: { goldPct: 0.3, tapPct: 0.12 }, crystalPrice: 340, upgradeBase: 2400,
    lore: 'Осторожно: превращает в золото даже удачу.',
  },
  {
    id: 'black_king', name: 'Чёрный король', subtitle: 'Black King Bar', rarity: 'epic', accent: '#f1bf69',
    mods: { bossPct: 0.28, allPct: 0.06 }, crystalPrice: 360, upgradeBase: 2600,
    lore: 'Пока горит его золотая печать, никакая тьма не коснётся стража.',
  },
  {
    id: 'radiance', name: 'Сияние', subtitle: 'Radiance', rarity: 'legendary', accent: '#ffd16e',
    mods: { dpsPct: 0.45, goldPct: 0.1 }, crystalPrice: 680, upgradeBase: 4600,
    lore: 'Солнце в ножнах. Враги ослепнут прежде, чем приблизятся.',
  },
  {
    id: 'daedalus', name: 'Дедалус', subtitle: 'Daedalus', rarity: 'legendary', accent: '#ffc35d',
    mods: { critChance: 0.08, critMult: 0.3 }, crystalPrice: 720, upgradeBase: 5000,
    lore: 'Идеальный выстрел не оставляет шанса на второй.',
  },
  {
    id: 'butterfly', name: 'Бабочка', subtitle: 'Butterfly', rarity: 'legendary', accent: '#6be7d0',
    mods: { dpsPct: 0.32, critChance: 0.05 }, crystalPrice: 740, upgradeBase: 5200,
    lore: 'Клинок порхает, как крылья сумеречной бабочки.',
  },
  {
    id: 'heart', name: 'Сердце Тарраска', subtitle: 'Heart of Tarrasque', rarity: 'legendary', accent: '#ff6d64',
    mods: { allPct: 0.18, dpsPct: 0.25 }, crystalPrice: 780, upgradeBase: 5500,
    lore: 'Оно всё ещё бьётся. Медленно. Неумолимо.',
  },
  {
    id: 'mjollnir', name: 'Мьёльнир', subtitle: 'Mjollnir', rarity: 'legendary', accent: '#82cfff',
    mods: { dpsPct: 0.28, critMult: 0.22 }, crystalPrice: 820, upgradeBase: 5800,
    lore: 'В грозу его молнии бьют даже сквозь камень.',
  },
  {
    id: 'aghanim', name: 'Скипетр Аганима', subtitle: "Aghanim's Scepter", rarity: 'mythic', accent: '#6fe6a1',
    mods: { ultPowerPct: 0.25, ultDurationMs: 2000, abilityPct: 0.2 }, crystalPrice: 1400, upgradeBase: 9000,
    lore: 'Раскрывает скрытую грань любого таланта. Иногда — с неожиданной стороны.',
  },
  {
    id: 'skadi', name: 'Око Скади', subtitle: 'Eye of Skadi', rarity: 'mythic', accent: '#7ad8ff',
    mods: { allPct: 0.22, critChance: 0.05, cooldownPct: 0.1 }, crystalPrice: 1500, upgradeBase: 9500,
    lore: 'Ледяной взгляд, от которого замирает само время.',
  },
  {
    id: 'satanic', name: 'Сатаник', subtitle: 'Satanic', rarity: 'mythic', accent: '#ff5c67',
    mods: { dpsPct: 0.45, critMult: 0.25, allPct: 0.08 }, crystalPrice: 1600, upgradeBase: 10000,
    lore: 'Сила, которую невозможно получить, не заплатив чем-то важным.',
  },
  {
    id: 'aegis', name: 'Аегис', subtitle: 'Aegis of the Immortal', rarity: 'mythic', accent: '#ffd071',
    mods: { allPct: 0.2, dpsPct: 0.2, goldPct: 0.2 }, crystalPrice: 0, upgradeBase: 12000,
    lore: 'Трофей Рошана. Дарует бесстрашие тем, кто уже видел смерть.',
    source: 'roshan',
  },
];
for (const item of ITEMS) {
  if (!item.source) item.source = item.priceGold ? 'gold' : 'crystal';
  if (item.id !== 'aegis') item.lootable = true;
}

export const LOOT_WEIGHTS = { common: 0.42, rare: 0.32, epic: 0.18, legendary: 0.07, mythic: 0.01 };
export const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary', 'mythic'];

export const MOD_LABELS = {
  tapPct: 'урон атак', dpsPct: 'DPS героев', allPct: 'весь урон', goldPct: 'золото',
  crystalPct: 'кристаллы', cooldownPct: 'скорость перезарядки', abilityPct: 'урон способностей',
  bossPct: 'урон по боссам', ultPowerPct: 'сила ультимейта', ultChargePct: 'заряд ультимейта',
};

export const BOSSES = [
  {
    id: 'butcher', name: 'Мясник', title: 'Тень Тёмной Тропы', reqStage: 4, hp: 1500, timeLimit: 45,
    crystals: 15, drop: 'battle_fury', trophyPct: 0.03, art: 'ghoul', accent: '#ff7258',
    lore: 'Он слышит запах золота и свежих ран. Не дай ему приблизиться.',
  },
  {
    id: 'lich', name: 'Король-Лич', title: 'Владыка Мёртвых Топей', reqStage: 8, hp: 18000, timeLimit: 55,
    crystals: 25, drop: 'desolator', trophyPct: 0.03, art: 'wraith', accent: '#72ecc9',
    lore: 'Его корона выкована из льда и последних вздохов павших.',
  },
  {
    id: 'shadow', name: 'Тень Преисподней', title: 'Пожиратель Душ', reqStage: 14, hp: 75000, timeLimit: 60,
    crystals: 40, drop: 'black_king', trophyPct: 0.04, art: 'golem', accent: '#ff9a5c',
    lore: 'Он собирает души, чтобы однажды собрать из них целый мир.',
  },
  {
    id: 'chaos', name: 'Владыка Хаоса', title: 'Рыцарь Разлома', reqStage: 22, hp: 200000, timeLimit: 75,
    crystals: 65, drop: 'heart', trophyPct: 0.04, art: 'demon', accent: '#ff5d67',
    lore: 'Из каждой трещины реальности он приходит вновь — ещё сильнее.',
  },
  {
    id: 'dragon', name: 'Древний Вирм', title: 'Пламя Первого Рассвета', reqStage: 32, hp: 480000, timeLimit: 80,
    crystals: 100, drop: 'radiance', trophyPct: 0.05, art: 'dragon', accent: '#ffc66f',
    lore: 'Последний из первых драконов. Его дыхание помнит рождение мира.',
  },
];

export const ROSHAN = {
  id: 'roshan', name: 'Рошан', title: 'Ужас Глубин', reqStage: 10, baseHp: 24000, timeLimit: 90,
  crystals: 55, drop: 'aegis', trophyPct: 0.05, art: 'roshan', accent: '#ff9258',
  lore: 'Древний страж Аегиса. С каждой охотой он становится лишь свирепее.',
};

export const ABILITIES = {
  q: {
    key: 'q', label: 'Q', name: 'Разлом', icon: 'rupture', cooldown: 8000, reqStage: 0,
    desc: 'Мгновенный удар: 600% базового урона атаки. Перезарядка 8 сек.',
    short: '600% урона атаки',
  },
  w: {
    key: 'w', label: 'W', name: 'Ледяная темница', icon: 'snowflake', cooldown: 20000, reqStage: 3,
    desc: 'Мгновенно: 1200% DPS героев. В рейде добавляет +5 сек к таймеру. Перезарядка 20 сек.',
    short: '1200% DPS героев',
  },
  e: {
    key: 'e', label: 'E', name: 'Золотой призыв', icon: 'midas', cooldown: 30000, reqStage: 6,
    desc: 'Золотая лихорадка: ×3 к получаемому золоту на 8 сек. Перезарядка 30 сек.',
    short: '×3 золота на 8 сек',
  },
  r: {
    key: 'r', label: 'R', name: 'Гнев Древних', icon: 'wrath', cooldown: 0, reqStage: 0,
    desc: 'На 10 сек: урон атак ×3, DPS героев ×2, шанс крита +25%. Заряжается атаками, убийствами и автоатакой.',
    short: 'Ярость Древних на 10 сек',
  },
};

export const EVENTS = {
  goblin: {
    id: 'goblin', name: 'Золотой гоблин', short: 'Золотой гоблин', icon: 'coins', duration: 16000,
    desc: 'Всё получаемое золото ×2.5', color: '#ffd05e',
  },
  meteor: {
    id: 'meteor', name: 'Метеоритный дождь', short: 'Метеориты', icon: 'meteor', duration: 15000,
    desc: 'Урон от атак ×2', color: '#ff845c',
  },
  spirits: {
    id: 'spirits', name: 'Духи предков', short: 'Духи предков', icon: 'spirit', duration: 15000,
    desc: 'DPS героев ×2.5', color: '#7ae8d2',
  },
  treasure: {
    id: 'treasure', name: 'Щедрый тайник', short: 'Тайник', icon: 'chest', duration: 0,
    desc: 'Мгновенный тайник с золотом и кристаллом', color: '#f1c56a',
  },
};

export const DAILY_REWARDS = [
  { day: 1, goldMult: 1.0, crystals: 1, title: 'Горсть золота', icon: 'coin' },
  { day: 2, goldMult: 1.8, crystals: 2, title: 'Дорожный припас', icon: 'bag' },
  { day: 3, goldMult: 2.8, crystals: 3, title: 'Знак удачи', icon: 'clover' },
  { day: 4, goldMult: 4.0, crystals: 5, title: 'Рунный дар', icon: 'orb' },
  { day: 5, goldMult: 5.5, crystals: 7, title: 'Благословение', icon: 'sparkles' },
  { day: 6, goldMult: 7.0, crystals: 9, title: 'Наследие героев', icon: 'helmet' },
  { day: 7, goldMult: 9.0, crystals: 12, title: 'Гнев Древних', icon: 'wrath' },
];

export const ACHIEVEMENTS = [
  {
    id: 'kills_10', name: 'Первая кровь', desc: 'Одолейте 10 врагов', icon: 'swords', target: 10,
    metric: s => s.stats.kills, reward: { gold: 80 },
  },
  {
    id: 'kills_100', name: 'Гроза леса', desc: 'Одолейте 100 врагов', icon: 'swords', target: 100,
    metric: s => s.stats.kills, reward: { gold: 400 },
  },
  {
    id: 'kills_1000', name: 'Легенда рубежей', desc: 'Одолейте 1000 врагов', icon: 'crown', target: 1000,
    metric: s => s.stats.kills, reward: { crystals: 6 },
  },
  {
    id: 'combo_25', name: 'В ритме боя', desc: 'Соберите серию из 25 атак', icon: 'flame', target: 25,
    metric: s => s.bestCombo, reward: { gold: 250 },
  },
  {
    id: 'combo_75', name: 'Неудержимый', desc: 'Соберите серию из 75 атак', icon: 'flame', target: 75,
    metric: s => s.bestCombo, reward: { crystals: 12 },
  },
  {
    id: 'stage_5', name: 'За пределами лагеря', desc: 'Достигните 5-го рубежа', icon: 'map', target: 5,
    metric: s => s.maxStage, reward: { gold: 150 },
  },
  {
    id: 'stage_10', name: 'Хранитель рубежа', desc: 'Достигните 10-го рубежа', icon: 'map', target: 10,
    metric: s => s.maxStage, reward: { crystals: 3 },
  },
  {
    id: 'stage_25', name: 'Покоритель земель', desc: 'Достигните 25-го рубежа', icon: 'trophy', target: 25,
    metric: s => s.maxStage, reward: { crystals: 12 },
  },
  {
    id: 'level_10', name: 'Закалённый в боях', desc: 'Достигните 10-го уровня стража', icon: 'star', target: 10,
    metric: s => s.level, reward: { crystals: 4 },
  },
  {
    id: 'boss_first', name: 'Палач боссов', desc: 'Победите первого рейд-босса', icon: 'skull', target: 1,
    metric: s => Object.values(s.bosses || {}).filter(b => b.defeated).length, reward: { crystals: 3 },
  },
  {
    id: 'boss_all', name: 'Коллекция трофеев', desc: 'Победите всех пятерых рейд-боссов', icon: 'skull', target: 5,
    metric: s => Object.values(s.bosses || {}).filter(b => b.defeated).length, reward: { crystals: 40 },
  },
  {
    id: 'roshan_1', name: 'Убийца Рошана', desc: 'Победите Рошана в его логове', icon: 'roshan', target: 1,
    metric: s => s.roshanKills || 0, reward: { crystals: 20 },
  },
  {
    id: 'loot_1', name: 'Не всё потеряно', desc: 'Откройте первый Древний ларец', icon: 'chest', target: 1,
    metric: s => s.lootOpened || 0, reward: { crystals: 2 },
  },
  {
    id: 'collector_6', name: 'Начало коллекции', desc: 'Соберите 6 артефактов', icon: 'gem', target: 6,
    metric: s => Object.keys(s.items || {}).length, reward: { crystals: 10 },
  },
  {
    id: 'collector_12', name: 'Хранитель сокровищ', desc: 'Соберите 12 артефактов', icon: 'gem', target: 12,
    metric: s => Object.keys(s.items || {}).length, reward: { crystals: 25 },
  },
  {
    id: 'heroes_4', name: 'Боевой отряд', desc: 'Наймите 4 героев', icon: 'helmet', target: 4,
    metric: s => Object.keys(s.heroes || {}).length, reward: { gold: 300 },
  },
  {
    id: 'heroes_8', name: 'Легион', desc: 'Наймите 8 героев', icon: 'helmet', target: 8,
    metric: s => Object.keys(s.heroes || {}).length, reward: { crystals: 20 },
  },
  {
    id: 'crit_500', name: 'Точная работа', desc: 'Нанесите 500 критических ударов', icon: 'target', target: 500,
    metric: s => s.stats.crits, reward: { crystals: 8 },
  },
  {
    id: 'prestige_1', name: 'Новая жизнь', desc: 'Совершите первое перерождение', icon: 'phoenix', target: 1,
    metric: s => s.prestige, reward: { crystals: 30 },
  },
  {
    id: 'daily_7', name: 'Верность делу', desc: 'Получите награду за 7 дней подряд', icon: 'gift', target: 7,
    metric: s => s.bestDailyStreak, reward: { crystals: 10 },
  },
];

export const ITEM_MAP = Object.fromEntries(ITEMS.map(x => [x.id, x]));
export const HERO_MAP = Object.fromEntries(HEROES.map(x => [x.id, x]));
export const UPGRADE_MAP = Object.fromEntries(UPGRADES.map(x => [x.id, x]));
export const TALENT_MAP = Object.fromEntries(TALENTS.map(x => [x.id, x]));
export const BOSS_MAP = Object.fromEntries(BOSSES.map(x => [x.id, x]));
export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map(x => [x.id, x]));
