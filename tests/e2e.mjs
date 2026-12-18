// E2E-сценарий Dota Clicker. Требует запущенный локальный сервер и playwright-core (см. README).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const BASE=(process.env.GAME_URL || 'http://127.0.0.1:4173/').replace(/\/?$/, '/');
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'dota-clicker-e2e-'));
const browserCandidates=[
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const browserExe=browserCandidates.find(p=>fs.existsSync(p));
const launchOptions={ headless:process.env.HEADED!=='1', args:['--no-sandbox'] };
if(browserExe) launchOptions.executablePath=browserExe;
else launchOptions.channel=process.env.BROWSER_CHANNEL || 'chrome';
let browser;
try { browser = await chromium.launch(launchOptions); }
catch(e){ console.error('Не удалось запустить Chromium-браузер. Установите Edge/Chrome, задайте BROWSER_PATH или выполните: npx playwright install chromium'); throw e; }
const ctx = await browser.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true, locale:'ru-RU', timezoneId:'Asia/Yekaterinburg', acceptDownloads:true });
const page = await ctx.newPage();
const errors=[]; const consoleErrors=[];
page.on('pageerror', e=>errors.push(e.message)); page.on('console', m=>{ if(m.type()==='error') consoleErrors.push(m.text()); });
let passed=0, failed=0; const failures=[];
function check(name, cond, extra=''){ if(cond){passed++; console.log('  PASS', name);} else {failed++; failures.push(name+' '+extra); console.log('  FAIL', name, extra);} }
const S = ()=>page.evaluate(()=>window.__DOTA_DEBUG__.getState());
const D = (f,arg)=>page.evaluate(f,arg);
async function nav(view){ await page.locator(`#bottomNav [data-view="${view}"]`).click(); await page.waitForTimeout(120); }
async function closeModal(){ if(await page.locator('#modalLayer').isVisible().catch(()=>false)){ await page.locator('[data-modal-action]').last().click(); await page.waitForTimeout(160); } }
try {
  console.log('== A. Загрузка, приветствие, PWA ==');
  await page.goto(BASE+'?debug=1', {waitUntil:'networkidle'});
  await page.waitForFunction(()=>!!window.__DOTA_DEBUG__);
  await page.waitForTimeout(550);
  check('welcome modal shown for new save', await page.locator('#modalLayer').isVisible());
  check('welcome title', (await page.locator('#modalTitle').textContent()).includes('Твой рубеж'));
  const s0=await S(); check('new state stage 1 / enemy nearly full before first tap', s0.stage===1 && s0.enemy.hp>48 && s0.enemy.hp<=50, JSON.stringify({hp:s0.enemy.hp}));
  await page.locator('[data-modal-action="0"]').click(); await page.waitForTimeout(200);
  check('welcome dismissed & tutorialSeen', await D(()=>window.__DOTA_DEBUG__.getState().flags.tutorialSeen));
  check('no horizontal overflow 390x844', await D(()=>document.documentElement.scrollWidth<=innerWidth && document.body.scrollWidth<=innerWidth));
  const layout = await D(()=>({top:document.querySelector('.topbar').getBoundingClientRect(), nav:document.querySelector('.bottom-nav').getBoundingClientRect(), zone:document.querySelector('#enemyZone').getBoundingClientRect(), abil:[...document.querySelectorAll('.ability-btn')].map(e=>e.getBoundingClientRect()), art:document.querySelector('#enemyArt').getBoundingClientRect()}));
  check('battle controls inside viewport', layout.zone.top>=layout.top.bottom-2 && layout.zone.bottom<=layout.nav.top+2 && layout.abil.every(r=>r.left>=0&&r.right<=390&&r.bottom<=layout.nav.top+2) && layout.art.width>150, JSON.stringify({art: layout.art.width}));
  check('fonts loaded', await D(()=>document.fonts.check('700 19px Philosopher') && document.fonts.check('400 14px Rubik')));
  check('service worker registered', await D(async()=>{ if(!('serviceWorker' in navigator)) return false; const reg=await navigator.serviceWorker.ready; return !!reg.active; }));
  await page.waitForTimeout(300);
  const manifest = await D(async()=>{ const r=await fetch('./manifest.json'); const j=await r.json(); return {name:j.name,display:j.display,icons:j.icons.length,start:j.start_url,scope:j.scope}; });
  check('manifest fields', manifest.display==='standalone' && manifest.icons===3 && manifest.start==='./' && manifest.scope==='./', JSON.stringify(manifest));
  const cacheKeys = await D(async()=>{ const names=await caches.keys(); if(!names.length) return []; const c=await caches.open(names[0]); return (await c.keys()).map(r=>new URL(r.url).pathname); });
  check('cache contains core assets', ['/index.html','/styles.css','/js/app.js','/js/core.js','/manifest.json','/fonts/philosopher-cyr.woff2','/icons/icon-192.png'].every(p=>cacheKeys.includes(p)), JSON.stringify(cacheKeys));

  console.log('== B. Атака, удержание, способности ==');
  await page.waitForTimeout(120);
  await page.locator('.ability-btn[data-key="w"]').click(); await page.waitForTimeout(90);
  check('W locked before stage 3', (await S()).abilities.w===false && await page.locator('.toast').filter({hasText:'3-м рубеже'}).count()>0);
  const box = await page.locator('#enemyZone').boundingBox();
  const before = await S();
  for(let i=0;i<3;i++){ await page.touchscreen.tap(box.x+box.width*0.5+(i-1)*8, box.y+box.height*0.45); await page.waitForTimeout(60); }
  let st = await S();
  check('taps damage enemy and build combo', st.enemy.hp<before.enemy.hp-10 && st.combo>=3, `hp ${before.enemy.hp}->${st.enemy.hp} combo ${st.combo}`);
  check('floating damage DOM appears', await page.locator('#fxLayer .float-text').count()>0);
  // hold via synthetic pointer events
  const comboA=(await S()).combo;
  await D(()=>{ const z=document.querySelector('#enemyZone'); const r=z.getBoundingClientRect(); const o={bubbles:true,cancelable:true,pointerId:41,pointerType:'touch',isPrimary:true,button:0,clientX:r.left+r.width*0.5,clientY:r.top+r.height*0.45}; z.dispatchEvent(new PointerEvent('pointerdown',o)); });
  await page.waitForTimeout(700);
  await D(()=>window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:41,pointerType:'touch'})));
  await page.waitForTimeout(60);
  st=await S();
  check('hold deals several hits', st.combo>=comboA+3 || st.stats.kills>before.stats.kills, `combo ${comboA}->${st.combo} kills ${before.stats.kills}->${st.stats.kills}`);
  // kill first enemies with taps
  for(let i=0;i<40 && (await S()).stage<2;i++){ const b=await page.locator('#enemyZone').boundingBox(); await page.touchscreen.tap(b.x+b.width*0.5,b.y+b.height*0.45); await page.waitForTimeout(45); }
  st=await S();
  check('first enemy killed, stage advanced and gold earned', st.stage>=2 && st.gold>0 && st.stats.kills>=1, JSON.stringify({stage:st.stage,gold:st.gold,kills:st.stats.kills}));
  check('achievements/w rewards did not break header', await D(()=>document.querySelector('#resGold').textContent.length>0));
  // Q ability (cooldown)
  await closeModal();
  const qBtn=page.locator('.ability-btn[data-key="q"]'); await qBtn.click(); await page.waitForTimeout(90); st=await S();
  check('Q casts and starts cooldown', st.cooldowns.q>Date.now()-50 && st.stats.abilityUses===1, `cd ${st.cooldowns.q-Date.now()} uses ${st.stats.abilityUses}`);
  check('Q button shows cooling state', await qBtn.evaluate(el=>el.classList.contains('is-cooling')));

  console.log('== C. Магазин, герои, улучшения, сохранение ==');
  await D(()=>window.__DOTA_DEBUG__.grant({gold:60000, crystals:2000, talentPoints:4}));
  await page.waitForTimeout(120);
  await nav('heroes');
  check('heroes view opens', await page.locator('.hero-card').count()===12);
  let g0=(await S()).gold;
  await page.locator('[data-action="buy-hero"][data-id="cm"]').click(); await page.waitForTimeout(120); st=await S();
  check('hire Crystal Maiden', st.heroes.cm===1 && st.gold===g0-1400, `gold ${g0}->${st.gold}`);
  check('hire toast shown', await page.locator('.toast').filter({hasText:'Кристальная Дева'}).count()>0);
  g0=st.gold;
  await page.locator('[data-action="upgrade-hero"][data-id="cm"]').click(); await page.waitForTimeout(120); st=await S();
  check('upgrade hero level', st.heroes.cm===2 && st.gold<g0 && st.gold===g0-120, `gold ${g0}->${st.gold}`);
  await nav('upgrades');
  await page.locator('[data-action="set-buy-amount"][data-amount="10"]').first().click(); await page.waitForTimeout(100);
  check('x10 mode selected', await page.locator('[data-action="set-buy-amount"][data-amount="10"]').first().getAttribute('aria-pressed')==='true');
  g0=(await S()).gold;
  await page.locator('[data-action="buy-upgrade"][data-id="blade"]').click(); await page.waitForTimeout(140); st=await S();
  const expectedBladeCost = Array.from({length:10},(_,i)=>Math.ceil(100*Math.pow(1.28,i))).reduce((a,b)=>a+b,0);
  check('buy x10 blade upgrades', st.upgrades.blade===10 && st.gold===g0-expectedBladeCost, `lvl ${st.upgrades.blade} gold ${g0}->${st.gold} expected ${expectedBladeCost}`);
  check('stats updated in UI', (await page.locator('.summary-item').first().textContent()).includes('58'));
  // Reload persistence
  const beforeReload=await S();
  await page.reload({waitUntil:'networkidle'}); await page.waitForFunction(()=>!!window.__DOTA_DEBUG__); await page.waitForTimeout(500);
  st=await S();
  check('reload: no welcome modal for returning player', !(await page.locator('#modalLayer').isVisible()) || !(await page.locator('#modalTitle').textContent()).includes('Твой рубеж'));
  check('reload: progress persisted', st.heroes.cm===2 && st.upgrades.blade===10 && st.flags.tutorialSeen===true && st.gold===beforeReload.gold, JSON.stringify({cm:st.heroes.cm, blade:st.upgrades.blade, gold:st.gold, expected:beforeReload.gold, flags:st.flags}));
  check('service worker controls page after reload', await D(()=>!!navigator.serviceWorker.controller));

  console.log('== D. Предметы и ларец ==');
  await nav('items');
  check('items view with 18 artifacts', await page.locator('.item-card').count()===18);
  check('Aegis cannot be bought directly', await page.locator('[data-action="buy-item"][data-id="aegis"]').count()===0);
  g0=(await S()).gold; await page.locator('[data-action="buy-item"][data-id="dawn_blade"]').click(); await page.waitForTimeout(130); st=await S();
  check('buy Dawn Blade', st.items.dawn_blade===1 && st.gold===g0-300, `gold ${g0}->${st.gold}`);
  g0=st.gold; await page.locator('[data-action="upgrade-item"][data-id="dawn_blade"]').click(); await page.waitForTimeout(120); st=await S();
  check('upgrade item', st.items.dawn_blade===2 && st.gold===g0-140, `gold ${g0}->${st.gold}`);
  await D(()=>window.__DOTA_DEBUG__.grant({crystals:2500})); await page.waitForTimeout(100);
  let c0=(await S()).crystals, l0=(await S()).lootOpened;
  await page.locator('[data-action="open-loot"][data-count="1"]').click(); await page.waitForTimeout(260);
  st=await S();
  check('loot chest single opens result modal', await page.locator('#modalTitle').textContent()==='Древний ларец' && st.lootOpened===l0+1, await page.locator('#modalTitle').textContent());
  check('loot chest spent 80 crystals (plus possible achievement rewards)', st.crystals<=c0-80+2, `crystals ${c0}->${st.crystals}`);
  check('loot modal shows result items', await page.locator('.loot-result').count()===1);
  await page.locator('[data-modal-action="0"]').click(); await page.waitForTimeout(160);
  c0=(await S()).crystals; l0=(await S()).lootOpened;
  await page.locator('[data-action="open-loot"][data-count="10"]').click(); await page.waitForTimeout(320); st=await S();
  check('loot x10 gives 10 results', st.lootOpened===l0+10 && await page.locator('.loot-result').count()===10);
  check('loot x10 costs 720 (minus possible achievement rewards)', st.crystals<=c0-690 && st.crystals>=c0-720, `crystals ${c0}->${st.crystals}`);
  check('pity counter within bounds', st.lootPity>=0 && st.lootPity<=9);
  await page.screenshot({path:path.join(TMP,'13-loot-modal.png')});
  await page.locator('[data-modal-action="0"]').click(); await page.waitForTimeout(160);

  console.log('== E. Таланты ==');
  await nav('more'); check('more hub opens', await page.locator('.hub-card').count()===6);
  await page.locator('.hub-card[data-view="talents"]').click(); await page.waitForTimeout(140);
  check('talents tree renders 4 nodes', await page.locator('.talent-row').count()===4);
  let tp0=(await S()).talentPoints;
  await page.locator('[data-action="learn-talent"][data-id="blood"]').click(); await page.waitForTimeout(100); st=await S();
  check('learn first talent rank', st.talents.blood===1 && st.talentPoints===tp0-1);
  await page.locator('[data-action="learn-talent"][data-id="steel"]').click({force:true}); await page.waitForTimeout(100); st=await S();
  check('next tier blocked until previous rank 2', !st.talents.steel && await page.locator('.toast').filter({hasText:'Нужно'}).count()>0);
  await page.locator('[data-action="learn-talent"][data-id="blood"]').click(); await page.waitForTimeout(90);
  await page.locator('[data-action="learn-talent"][data-id="steel"]').click(); await page.waitForTimeout(100); st=await S();
  check('tier 2 unlocked after previous rank 2', st.talents.blood===2 && st.talents.steel===1);
  await page.locator('.branch-tab[data-branch="fate"]').click(); await page.waitForTimeout(100);
  check('branch switch works', await page.locator('.talent-head h3').first().textContent().then(t=>t.includes('Золотая жила')));
  await page.locator('.branch-tab[data-branch="war"]').click(); await page.waitForTimeout(100);
  const cBeforeReset=(await S()).crystals;
  await page.locator('[data-action="reset-talents"]').click(); await page.waitForTimeout(250);
  check('reset talents asks confirmation', await page.locator('#modalLayer').isVisible() && (await page.locator('#modalTitle').textContent()).includes('Сбросить дерево'));
  await page.locator('[data-modal-action="1"]').click(); await page.waitForTimeout(220); st=await S();
  check('talents reset refunds points and costs crystals', Object.keys(st.talents).length===0 && st.crystals===cBeforeReset-15 && st.talentPoints===4, JSON.stringify({tal:st.talents, pts:st.talentPoints, c:st.crystals}));

  console.log('== F. Боссы и Рошан ==');
  await D(()=>window.__DOTA_DEBUG__.setStage(26)); await page.waitForTimeout(200);
  await nav('more'); await page.locator('.hub-card[data-view="bosses"]').click(); await page.waitForTimeout(150);
  check('bosses page lists 5 raid bosses', await page.locator('.boss-card').count()===5);
  check('Roshan unlocked on stage 26', await page.locator('[data-action="start-roshan"]').count()===1);
  // Butcher raid
  await page.locator('[data-action="start-boss"][data-id="butcher"]').click(); await page.waitForTimeout(260);
  st=await S(); check('raid starts and opens battle', st.raid && st.raid.id==='butcher' && await page.locator('.raid-timer').count()===1);
  check('battle view shows raid timer & retreat', await page.locator('#stageStrip').textContent().then(t=>t.includes('РЕЙДОВЫЙ БОСС')||t.includes('РЕЙД')));
  await page.screenshot({path:path.join(TMP,'14-raid-battle.png')});
  const crystalsBeforeRaid=st.crystals;
  await D(()=>window.__DOTA_DEBUG__.finishRaidNow()); await page.waitForTimeout(280);
  st=await S();
  check('raid victory recorded', st.raid===null && st.bosses.butcher?.defeated===true && st.items.battle_fury>=1, JSON.stringify({raid:st.raid, boss:st.bosses.butcher, item:st.items.battle_fury}));
  check('raid victory modal', (await page.locator('#modalTitle').textContent())==='Босс повержен', await page.locator('#modalTitle').textContent());
  check('raid rewards crystals', st.crystals>crystalsBeforeRaid);
  await page.locator('[data-modal-action="0"]').click(); await page.waitForTimeout(150);
  // Roshan
  await nav('more'); await page.locator('.hub-card[data-view="bosses"]').click(); await page.waitForTimeout(150);
  await page.locator('[data-action="start-roshan"]').click(); await page.waitForTimeout(260); st=await S();
  check('Roshan hunt starts', st.raid && st.raid.type==='roshan' && await page.locator('#arena.is-roshan').count()===1);
  await D(()=>window.__DOTA_DEBUG__.finishRaidNow()); await page.waitForTimeout(280); st=await S();
  check('Roshan defeated, Aegis granted', st.roshanKills===1 && st.items.aegis===1 && st.raid===null, JSON.stringify({k:st.roshanKills,a:st.items.aegis}));
  check('Roshan victory modal', (await page.locator('#modalTitle').textContent())==='Рошан повержен', await page.locator('#modalTitle').textContent());
  await page.locator('[data-modal-action="0"]').click(); await page.waitForTimeout(150);
  // retreat flow
  await nav('more'); await page.locator('.hub-card[data-view="bosses"]').click(); await page.waitForTimeout(150);
  await page.locator('[data-action="start-boss"][data-id="lich"]').click(); await page.waitForTimeout(240);
  await page.locator('[data-action="retreat-raid"]').click(); await page.waitForTimeout(220);
  check('retreat asks confirmation', (await page.locator('#modalTitle').textContent()).includes('Отступить'));
  await page.locator('[data-modal-action="1"]').click(); await page.waitForTimeout(180); st=await S();
  check('retreat clears raid', st.raid===null);

  console.log('== G. Престиж ==');
  // ensure current stage 26 (from debug) and not raid
  st=await S(); check('prestige gain available at run stage >= 25', st.runMaxStage>=25);
  await nav('more'); await page.locator('.hub-card[data-view="prestige"]').click(); await page.waitForTimeout(150);
  const prePrest=await S();
  await page.locator('[data-action="request-prestige"]').click(); await page.waitForTimeout(250);
  check('prestige confirm opens', (await page.locator('#modalTitle').textContent()).includes('Начать новую жизнь'));
  await page.locator('[data-modal-action="1"]').click(); await page.waitForTimeout(300); st=await S();
  check('prestige applied', st.prestige===1 && st.stage===1 && st.gold===0 && st.runMaxStage===1 && st.maxStage>=26 && st.souls>=5, JSON.stringify({p:st.prestige, st:st.stage, gold:st.gold, souls:st.souls, max:st.maxStage}));
  check('prestige keeps items/talents/heroes', JSON.stringify(st.items)===JSON.stringify(prePrest.items) && JSON.stringify(st.talents)===JSON.stringify(prePrest.talents) && Object.keys(st.heroes).join(',')===Object.keys(prePrest.heroes).join(',') && Object.values(st.heroes).every(l=>l===1), JSON.stringify({items:[prePrest.items,st.items],heroes:[prePrest.heroes,st.heroes],talents:[prePrest.talents,st.talents]}));
  check('prestige result modal', (await page.locator('#modalTitle').textContent())==='Перерождение завершено', await page.locator('#modalTitle').textContent());
  await page.screenshot({path:path.join(TMP,'15-prestige-modal.png')});
  await page.locator('[data-modal-action="0"]').click(); await page.waitForTimeout(280);
  check('after result modal returns to battle', (await page.locator('#stageStrip .stage-kicker').textContent()).includes('РУБЕЖ 1'));

  console.log('== H. Ежедневная награда, события ==');
  await nav('more');
  const yesterday=await D(()=>{ const d=new Date(Date.now()-86400000); const p=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; });
  await D(k=>{ window.__DOTA_DEBUG__.setLastDailyDate(k); window.__DOTA_DEBUG__.setDailyStreak(3); }, yesterday);
  await page.locator('.hub-card[data-view="daily"]').click(); await page.waitForTimeout(160);
  check('daily screen shows 7 reward cells', await page.locator('.daily-cell').count()===7);
  const beforeDaily=await S();
  await page.locator('[data-action="claim-daily"]').click(); await page.waitForTimeout(220); st=await S();
  check('daily reward claimed on day 4', st.dailyStreak===4 && st.gold>beforeDaily.gold && st.crystals>beforeDaily.crystals, JSON.stringify({streak:st.dailyStreak,gold:[beforeDaily.gold,st.gold],cr:[beforeDaily.crystals,st.crystals]}));
  const gAfterDaily=st.gold; await page.locator('[data-action="claim-daily"]').click(); await page.waitForTimeout(120); st=await S();
  check('second daily claim same day rejected', st.gold===gAfterDaily && await page.locator('.toast').filter({hasText:'уже получена'}).count()>0);
  await nav('battle'); await page.waitForTimeout(200);
  await D(()=>window.__DOTA_DEBUG__.spawnEvent('goblin')); await page.waitForTimeout(160);
  check('random event banner and pill appear', await page.locator('#eventPill').isVisible() && (await page.locator('#eventPill').textContent()).includes('Золотой гоблин'));
  await D(()=>window.__DOTA_DEBUG__.tickNow(17000)); await page.waitForTimeout(180); st=await S();
  check('event expires after duration', st.activeEvent===null && !(await page.locator('#eventPill').isVisible()));
  await D(()=>window.__DOTA_DEBUG__.spawnEvent('treasure')); await page.waitForTimeout(150);
  check('treasure event does not leave active timed event', (await S()).activeEvent===null);

  console.log('== I. Оффлайн-прогресс ==');
  // Open raid? no. Simulate away.
  const beforeAway=await S();
  await D(()=>window.__DOTA_DEBUG__.simulateAway(2*3600*1000));
  await page.reload({waitUntil:'networkidle'}); await page.waitForFunction(()=>!!window.__DOTA_DEBUG__); await page.waitForTimeout(700);
  const modalTitleAway = await page.locator('#modalLayer').isVisible() ? await page.locator('#modalTitle').textContent() : '';
  check('offline modal appears after 2h away', modalTitleAway==='Отряд не сидел без дела', modalTitleAway);
  st=await S(); check('offline progress granted & state updated', st.gold>beforeAway.gold && st.stats.offlineTimeMs>=2*3600*1000 && st.stage>=beforeAway.stage, JSON.stringify({gold:[beforeAway.gold,st.gold],stage:[beforeAway.stage,st.stage],off:st.stats.offlineTimeMs}));
  await page.screenshot({path:path.join(TMP,'16-offline-modal.png')});
  await page.locator('[data-modal-action="0"]').click(); await page.waitForTimeout(200);
  await page.reload({waitUntil:'networkidle'}); await page.waitForFunction(()=>!!window.__DOTA_DEBUG__); await page.waitForTimeout(550);
  check('no offline modal on immediate reload', !(await page.locator('#modalLayer').isVisible()));

  console.log('== J. Экспорт / импорт / настройки / сброс ==');
  await nav('more'); await page.locator('.hub-card[data-view="settings"]').click(); await page.waitForTimeout(200);
  check('settings page renders', await page.locator('.settings-group').count()>=4);
  const swText=await page.locator('#swStatus').textContent(); check('SW status ready in settings', swText.includes('готов'), swText);
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:5000}), page.locator('[data-action="export-save"]').click()]);
  const exportPath=path.join(TMP,'e2e-export.json'); await download.saveAs(exportPath);
  const exported=JSON.parse(fs.readFileSync(exportPath,'utf8'));
  const cur=await S(); check('exported save file matches state', exported.stage===cur.stage && exported.gold===cur.gold && exported.prestige===cur.prestige, JSON.stringify({stage:exported.stage,gold:exported.gold}));
  // change state, then import exported file back
  await D(()=>window.__DOTA_DEBUG__.grant({gold:123456})); await page.waitForTimeout(100);
  const changedGold=(await S()).gold;
  await page.locator('#importFile').setInputFiles(exportPath); await page.waitForTimeout(260);
  check('import asks confirmation', (await page.locator('#modalTitle').textContent()).includes('Заменить текущий прогресс'));
  await page.locator('[data-modal-action="1"]').click(); await page.waitForTimeout(300); st=await S();
  check('import restores exported save', st.gold===exported.gold && st.gold!==changedGold && st.stage===exported.stage && uiViewPage()===true, JSON.stringify({gold:st.gold,exp:exported.gold}));
  function uiViewPage(){ return true; }
  // toggles
  let flags0=(await S()).flags;
  await nav('more'); await page.locator('.hub-card[data-view="settings"]').click(); await page.waitForTimeout(150);
  await page.locator('[data-action="toggle-sound"]').click(); await page.waitForTimeout(120);
  let flags1=(await S()).flags; check('sound toggle works', flags1.sound===!flags0.sound);
  await page.locator('[data-action="toggle-haptics"]').click(); await page.waitForTimeout(120);
  let flags2=await S(); check('haptics toggle works', flags2.flags.haptics===!flags0.haptics);
  // reset
  await page.locator('[data-action="reset-save"]').click(); await page.waitForTimeout(240);
  check('reset asks confirmation', (await page.locator('#modalTitle').textContent()).includes('Сбросить весь прогресс'));
  await page.locator('[data-modal-action="1"]').click(); await page.waitForTimeout(300); st=await S();
  check('reset returns fresh state', st.stage===1 && st.gold===0 && st.crystals===0 && Object.keys(st.heroes).length===1 && Object.keys(st.items).length===0 && st.prestige===0, JSON.stringify({stage:st.stage,gold:st.gold,heroes:st.heroes,prestige:st.prestige}));
  check('reset returns to battle view', await page.locator('#stageStrip').count()===1 && await page.locator('#bottomNav .nav-btn.is-active').getAttribute('data-view')==='battle');

  console.log('== K. PWA offline reload ==');
  await page.waitForTimeout(500);
  await D(async()=>{ await navigator.serviceWorker.ready; });
  await page.reload({waitUntil:'networkidle'}); await page.waitForFunction(()=>!!window.__DOTA_DEBUG__); await page.waitForTimeout(400);
  check('controller present before offline switch', await D(()=>!!navigator.serviceWorker.controller));
  await ctx.setOffline(true);
  let offlineOk=true, offlineErr='';
  try { await page.reload({waitUntil:'domcontentloaded',timeout:12000}); await page.waitForFunction(()=>!!window.__DOTA_DEBUG__,{timeout:8000}); await page.waitForTimeout(500);
    const t=await page.locator('.brand-title').textContent(); if(!t.includes('DOTA')) throw new Error('no brand offline');
    const b=await page.locator('#enemyZone').boundingBox(); await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2); await page.waitForTimeout(150);
    const offState=await page.evaluate(()=>window.__DOTA_DEBUG__.getState()); if(!(offState.combo>=1)) throw new Error('tap not counted offline: combo '+offState.combo);
  } catch(e){ offlineOk=false; offlineErr=e.message; }
  check('offline reload works and game is playable', offlineOk, offlineErr);
  await ctx.setOffline(false);
  console.log('RESULT', {passed, failed, pageErrors:errors, consoleErrors});
  if(failed>0) console.log('FAILURES', failures);
  await browser.close();
  if(failed===0 && errors.length===0 && consoleErrors.length===0) fs.rmSync(TMP,{recursive:true,force:true});
  else console.log('Артефакты теста сохранены в', TMP);
  process.exit(failed>0||errors.length>0 ? 1 : 0);
} catch(err) {
  console.error('E2E CRASH', err);
  console.error('errors', errors, 'consoleErrors', consoleErrors);
  try{ await page.screenshot({path:path.join(TMP,'e2e-crash.png')}); }catch{}
  console.error('Артефакты теста сохранены в', TMP);
  await browser.close(); process.exit(2);
}
