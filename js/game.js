// 一念修仙：游戏逻辑（状态、修炼、突破、刷怪、炼丹、锻造、装备）
const L = DATA.layers;
const rnd = Math.random;
const ri = r => REALMS.indexOf(r);
const fmt = n => {
  n = Math.floor(n);
  if (n >= 1e8) return (n / 1e8).toFixed(2).replace(/\.?0+$/, '') + '亿';
  if (n >= 1e4) return (n / 1e4).toFixed(1).replace(/\.0$/, '') + '万';
  return n.toLocaleString();
};
function rollQ(p) { let x = rnd() * 100; for (let i = 0; i < 5; i++) { x -= p[i]; if (x < 0) return i; } return 4; }
function emptyMats() { const o = {}; REALMS.slice(1).forEach(r => o[r] = [0, 0, 0, 0, 0]); return o; }

function newState(name, path) {
  return {
    name, path, created: Date.now(),
    vsec: 0,                 // 游戏内经过的秒数（含离线）
    lastReal: Date.now(),
    speed: 1,
    layer: 0, exp: 0, tickAcc: 0,
    breakCdUntil: 0,
    stone: 0,
    yaodan: emptyMats(), shoucai: emptyMats(),
    pills: emptyMats(),      // 修为丹 [境界][品质]
    pj: emptyMats(),         // 破境丹 [目标境界][品质]
    gear: [], nextId: 1,
    equip: { 武器: null, 防具: null, 饰品: null, 法宝1: null, 法宝2: null, 法宝3: null },
    unlocked: {},            // 已购买的丹方 / 图纸
    furnace: { alch: 1, forge: 1 },
    jobs: { alch: null, forge: null }, // 正在炼制的炉子
    pity: { alch: 0, forge: 0 },
    pillDay: '', pillUsed: 0,
    incense: CFG.INCENSE_GIFT, incenseUntil: 0,
    battle: null,
    log: [],
    stats: { kills: 0, waves: 0 },
  };
}

// ---------- 时间相关 ----------
const G = {
  s: null,
  bl: [],   // 战斗记录（只在内存里，不存档）
  _q: false,
  blog(m, c) { if (this._q) return; this.bl.unshift({ t: Date.now(), m, c: c || '' }); if (this.bl.length > 60) this.bl.length = 60; },
  serverDay() { return Math.floor(this.s.vsec / 86400) + 1; },
  daoYears() { return Math.floor(this.s.vsec / CFG.DAO_YEAR); },
  layer() { return L[this.s.layer]; },
  realm() { return L[this.s.layer].r; },
  log(msg, cls) {
    const s = this.s;
    s.log.unshift({ t: s.vsec, msg, cls: cls || '' });
    if (s.log.length > 80) s.log.length = 80;
  },
  today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); },

  // ---------- 属性 ----------
  gearDef(item) { return DATA.gear.find(g => g.realm === item.realm && g.type === item.type && (g.path === this.s.path || g.path === '通用')); },
  itemStats(item) {
    const d = this.gearDef(item); const m = Q_MUL[item.q];
    if (!d) return {};
    const st = {};
    ['hp', 'mp', 'pa', 'ma', 'pd', 'md'].forEach(k => { if (d[k]) st[k] = Math.round(d[k] * m); });
    ['cr', 'cdm', 'fz', 'fj'].forEach(k => { if (d[k]) st[k] = d[k] * m; });
    return st;
  },
  treasure(item) { // 法宝战斗参数
    const d = this.gearDef(item); const m = Q_MUL[item.q]; const r = ri(item.realm);
    const t = { type: item.type, cool: d.cool, mul: d.mul * m, flat: Math.round(d.flat * m) };
    if (item.type === '盘') { t.pct = (0.15 + 0.03 * r) * m; t.dur = 6; }
    if (item.type === '链' || item.type === '鼓') { t.pct = (0.10 + 0.02 * r) * m; t.dur = item.type === '链' ? 6 : 8; }
    return t;
  },
  attrs() {
    const s = this.s, l = this.layer(), y = this.daoYears();
    const a = { hp: l.hp + y * CFG.DAO_HP, mp: l.mp + y * CFG.DAO_MP, pa: l.atk, ma: l.atk, pd: l.df, md: l.df, cr: l.cr, cdm: l.cd, fz: 0, fj: 0 };
    for (const slot of SLOTS) {
      const it = s.gear.find(g => g.id === s.equip[slot]);
      if (!it) continue;
      const st = this.itemStats(it);
      for (const k in st) a[k] += st[k];
    }
    a.power = Math.round((0.1 * a.hp + 0.2 * a.mp + a.pa + a.ma + a.pd + a.md) * (1 + a.cr * (a.cdm - 1)) * (1 + 0.3 * (a.fz + a.fj)));
    return a;
  },

  // ---------- 修炼 ----------
  perTick() { const l = this.layer(); return l.lq * l.ab; },
  isRealmEnd(i) { return i === L.length - 1 || L[i + 1].r !== L[i].r; },
  addExp(v) {
    const s = this.s;
    s.exp += v;
    while (s.exp >= L[s.layer].need && !this.isRealmEnd(s.layer)) {
      s.exp -= L[s.layer].need; s.layer++;
      if (L[s.layer].l === 1 && L[s.layer].s !== '—') this.log(`进入${L[s.layer].r}${L[s.layer].s}`, 'good');
    }
    if (this.isRealmEnd(s.layer) && s.exp > L[s.layer].need) s.exp = L[s.layer].need; // 修满后等待突破
  },
  canBreak() {
    const s = this.s;
    if (!this.isRealmEnd(s.layer) || s.exp < L[s.layer].need) return { ok: false, why: '修为未满' };
    if (s.layer === L.length - 1) return { ok: false, why: '后续境界敬请期待' };
    const to = L[s.layer + 1].r;
    if (to === '返虚' && this.serverDay() <= CFG.LINGJIE_DAY) return { ok: false, why: `灵界未开放（开服第 ${CFG.LINGJIE_DAY} 天后）` };
    if (s.vsec < s.breakCdUntil) return { ok: false, why: `突破冷却中 ${Math.ceil((s.breakCdUntil - s.vsec) / 60)} 分钟` };
    return { ok: true, to };
  },
  breakRate(pjSel) { // pjSel: 品质数组，最多 3 颗
    const c = this.canBreak(); if (!c.ok) return 0;
    return Math.min(1, BREAK[c.to].rate + pjSel.reduce((a, q) => a + PJ_RATE[q], 0));
  },
  doBreak(pjSel) {
    const s = this.s, c = this.canBreak();
    if (!c.ok) return;
    pjSel = pjSel.slice(0, PJ_MAX);
    for (const q of pjSel) { if (!s.pj[c.to] || s.pj[c.to][q] <= 0) return this.log('破境丹不足', 'bad'); }
    pjSel.forEach(q => s.pj[c.to][q]--);
    const rate = this.breakRate([]) + pjSel.reduce((a, q) => a + PJ_RATE[q], 0);
    if (rnd() < Math.min(1, rate)) {
      s.exp = 0; s.layer++;
      this.log(`突破成功！晋升${L[s.layer].n}`, 'gold');
      return true;
    }
    s.breakCdUntil = s.vsec + BREAK[c.to].cd;
    this.log(`冲击${c.to}失败，修为未损，${BREAK[c.to].cd / 60} 分钟后可再次突破`, 'bad');
    return false;
  },

  // ---------- 丹药 ----------
  pillLeft() { const s = this.s; if (s.pillDay !== this.today()) { s.pillDay = this.today(); s.pillUsed = 0; } return CFG.PILL_DAILY - s.pillUsed; },
  eatPill(realm, q) {
    const s = this.s;
    if (ri(realm) > ri(this.realm())) return this.log('不能服用高于当前境界的丹药', 'bad');
    if (this.pillLeft() <= 0) return this.log('今天已服满 14 颗修为丹', 'bad');
    if (s.pills[realm][q] <= 0) return;
    s.pills[realm][q]--; s.pillUsed++;
    const v = pillValue(realm, q);
    this.addExp(v);
    this.log(`服用${Q_NAMES[q]}品${PILL_XW[realm]}，修为 +${fmt(v)}`, 'good');
  },

  // ---------- 炼丹 / 锻造 ----------
  recipeKey(kind, realm, type) { return kind === 'pill' ? `丹:${realm}:${type}` : `图:${realm}:${type}`; },
  recipePrice(kind, realm, type) {
    if (kind === 'pill') {
      const list = DATA.recipes.filter(r => r.cat === '丹方' && r.realm === realm);
      return type === '修为' ? (list[0] || {}).price : (list[1] || {}).price;
    }
    const t2 = type === '玉佩' ? (this.s.path === '法修' ? '法玉佩' : '武玉佩') : type;
    const r = DATA.recipes.find(r => r.cat.startsWith('图纸') && r.realm === realm && r.name.includes('（' + t2 + '）'));
    return r ? r.price : null;
  },
  buyRecipe(kind, realm, type) {
    const s = this.s, k = this.recipeKey(kind, realm, type), p = this.recipePrice(kind, realm, type);
    if (s.unlocked[k] || p == null) return;
    if (s.stone < p) return this.log('灵石不足', 'bad');
    s.stone -= p; s.unlocked[k] = true;
    this.log(`购买${kind === 'pill' ? '丹方' : '图纸'}：${realm}${type}`, 'good');
  },
  upgradeFurnace(which) {
    const s = this.s, lv = s.furnace[which];
    if (lv >= 10) return;
    const c = FURNACE_COST[lv];
    if (s.stone < c) return this.log('灵石不足', 'bad');
    s.stone -= c; s.furnace[which]++;
    this.log(`${which === 'alch' ? '炼丹炉' : '锻造炉'}升到 ${s.furnace[which]} 级`, 'good');
  },
  craftRoll(which, inQ) {
    const s = this.s;
    if (s.pity[which] >= PITY_MAX) { s.pity[which] -= PITY_MAX; return { q: rnd() < 0.8 ? 3 : 4, pity: true }; }
    if (rnd() < CRAFT_FAIL[inQ]) return { fail: true };
    return { q: rollQ(FURNACE_P[s.furnace[which] - 1]) };
  },
  // ---------- 炼制（需要时间，离线也继续） ----------
  // which: 'alch' | 'forge'；type: 炼丹为 '修为'|'破境'，锻造为装备类型；realm = 材料境界
  craftTime(realm) { return CRAFT_TIME[realm] || 60; },
  startCraft(which, realm, type, inQ, n) {
    const s = this.s, N = CFG.MAT_PER_CRAFT, mats = which === 'alch' ? s.yaodan : s.shoucai;
    if (!s.jobs) s.jobs = { alch: null, forge: null };
    if (s.jobs[which] && !s.jobs[which].finished) return this.log('炉中还有未完成的炼制', 'bad');
    if (!s.unlocked[this.recipeKey(which === 'alch' ? 'pill' : 'gear', realm, type)]) return this.log(which === 'alch' ? '还没有这张丹方' : '还没有这张图纸', 'bad');
    if (which === 'alch' && type === '破境' && !PILL_PJ[REALMS[ri(realm) + 1]]) return;
    n = Math.max(1, Math.min(n, Math.floor(mats[realm][inQ] / N)));
    if (mats[realm][inQ] < N) return this.log(`${Q_NAMES[inQ]}品${realm}${which === 'alch' ? '妖丹' : '兽材'}不足 ${N} 个`, 'bad');
    mats[realm][inQ] -= N * n;
    s.jobs[which] = { realm, type, q: inQ, total: n, done: 0, t: 0, per: this.craftTime(realm), res: [0, 0, 0, 0, 0], fail: 0, items: [], finished: false };
    this.log(`开始${which === 'alch' ? '炼制' : '锻造'} ${n} 炉`, '');
    return true;
  },
  stopCraft(which) { // 停炉：退回还没炼完的材料
    const s = this.s, j = s.jobs && s.jobs[which]; if (!j || j.finished) return;
    const left = j.total - j.done, mats = which === 'alch' ? s.yaodan : s.shoucai;
    mats[j.realm][j.q] += left * CFG.MAT_PER_CRAFT;
    j.total = j.done; j.finished = true;
    this.log(`停炉，退回 ${left * CFG.MAT_PER_CRAFT} 个材料`, '');
  },
  craftOne(which, j, quiet) {
    const s = this.s, N = CFG.MAT_PER_CRAFT;
    const r = this.craftRoll(which, j.q);
    s.pity[which] += PITY_GAIN[j.q];
    if (r.fail) { j.fail++; if (!quiet) this.log(which === 'alch' ? `炸炉，${N} 个妖丹化为灰烬` : `锻造失败，${N} 个兽材损毁`, 'bad'); return; }
    j.res[r.q]++;
    if (which === 'alch') {
      const target = j.type === '破境' ? REALMS[ri(j.realm) + 1] : j.realm;
      (j.type === '破境' ? s.pj[target] : s.pills[j.realm])[r.q]++;
      if (r.q >= 3 || r.pity) this.log(`${r.pity ? '【保底】' : ''}炼成${Q_NAMES[r.q]}品${j.type === '破境' ? PILL_PJ[target] : PILL_XW[j.realm]}`, 'gold');
    } else {
      const it = { id: s.nextId++, realm: j.realm, type: j.type, q: r.q };
      s.gear.push(it); j.items.push(it.id);
      if (r.q >= 3 || r.pity) this.log(`${r.pity ? '【保底】' : ''}锻造出${Q_NAMES[r.q]}品${this.gearDef(it).name}`, 'gold');
    }
  },
  craftStep(quiet) {
    const s = this.s; if (!s.jobs) return;
    for (const which of ['alch', 'forge']) {
      const j = s.jobs[which]; if (!j || j.finished) continue;
      if (++j.t >= j.per) {
        j.t = 0; j.done++; this.craftOne(which, j, quiet);
        if (j.done >= j.total) { j.finished = true; this.log(`${which === 'alch' ? '丹炉' : '锻造炉'}出炉：成功 ${j.total - j.fail} 炉${j.fail ? `，失败 ${j.fail} 炉` : ''}`, 'good'); }
      }
    }
  },
  collectCraft(which) { if (this.s.jobs) this.s.jobs[which] = null; },

  // ---------- 装备 ----------
  slotsFor(item) {
    if (item.type === '扇' || item.type === '剑') return ['武器'];
    if (item.type.endsWith('甲')) return ['防具'];
    if (item.type === '玉佩') return ['饰品'];
    return ['法宝1', '法宝2', '法宝3'];
  },
  equipItem(id) {
    const s = this.s, it = s.gear.find(g => g.id === id); if (!it) return;
    if (ri(it.realm) > ri(this.realm())) return this.log(`需要达到${it.realm}才能穿戴`, 'bad');
    const slots = this.slotsFor(it);
    if (slots.length > 1) { // 法宝：同类型替换，否则找空位
      const same = slots.find(sl => { const e = s.gear.find(g => g.id === s.equip[sl]); return e && e.type === it.type; });
      const free = slots.find(sl => !s.equip[sl]);
      s.equip[same || free || slots[0]] = id;
    } else s.equip[slots[0]] = id;
    if (s.battle) s.battle.cds = {};
  },
  unequip(slot) { this.s.equip[slot] = null; },
  // 一键装备：每个栏位换上评分最高的（法宝取三种类型各一件）
  gearScore(it) { const st = this.itemStats(it); return 0.1 * (st.hp || 0) + 0.2 * (st.mp || 0) + (st.pa || 0) + (st.ma || 0) + (st.pd || 0) + (st.md || 0) + 200 * ((st.cr || 0) + (st.cdm || 0) * .3 + (st.fz || 0) + (st.fj || 0)) + (this.gearDef(it).mul || 0) * 100 * Q_MUL[it.q] * (ri(it.realm) + 1); },
  autoEquip() {
    const s = this.s, ok = s.gear.filter(g => ri(g.realm) <= ri(this.realm()) && this.gearDef(g));
    const best = list => list.sort((a, b) => this.gearScore(b) - this.gearScore(a))[0];
    let n = 0; const set = (sl, it) => { if (it && s.equip[sl] !== it.id) { s.equip[sl] = it.id; n++; } };
    set('武器', best(ok.filter(g => this.slotsFor(g)[0] === '武器')));
    set('防具', best(ok.filter(g => this.slotsFor(g)[0] === '防具')));
    set('饰品', best(ok.filter(g => this.slotsFor(g)[0] === '饰品')));
    const tr = PATH_TYPES[s.path].法宝.map(t => best(ok.filter(g => g.type === t))).filter(Boolean).sort((a, b) => this.gearScore(b) - this.gearScore(a));
    const more = ok.filter(g => this.slotsFor(g).length > 1 && !tr.includes(g)).sort((a, b) => this.gearScore(b) - this.gearScore(a));
    const pick = [...tr, ...more].slice(0, 3);
    ['法宝1', '法宝2', '法宝3'].forEach((sl, i) => set(sl, pick[i]));
    if (n && s.battle) s.battle.cds = {};
    this.log(n ? `一键装备：换上 ${n} 件` : '已经是最好的装备了', n ? 'good' : '');
  },
  discard(id) {
    const s = this.s;
    for (const k in s.equip) if (s.equip[k] === id) s.equip[k] = null;
    s.gear = s.gear.filter(g => g.id !== id);
  },

  // ---------- 刷怪 ----------
  mapsOpen() { const r = ri(this.realm()); return DATA.maps.filter(m => ri(m.realm) <= Math.max(1, r)); },
  startBattle(mapId) {
    const s = this.s;
    s.battle = { mapId, wave: 0, mons: [], hp: this.attrs().hp, shield: 0, shieldUntil: 0, buff: 0, buffUntil: 0, deadUntil: 0, cds: {}, mode: s.battle ? s.battle.mode : 3, monTimer: 0, got: { stone: 0, yd: 0, sc: 0, kills: 0, t0: s.vsec }, drops: [] };
    this.spawn();
    this.log(`进入${DATA.maps.find(m => m.id === mapId).name}`, '');
  },
  stopBattle() { if (this.s.battle) this.log('停止刷怪', ''); this.s.battle = null; },
  setMode(n) {
    const s = this.s; if (!s.battle) return;
    if (n === 4 && s.vsec >= s.incenseUntil) {
      if (s.incense <= 0) return this.log('没有引魔香', 'bad');
      s.incense--; s.incenseUntil = s.vsec + CFG.INCENSE_TIME;
      this.log('点燃引魔香，30 分钟内每波 4 只', 'gold');
    }
    s.battle.mode = n;
  },
  spawn() {
    const s = this.s, b = s.battle, map = DATA.maps.find(m => m.id === b.mapId);
    b.wave++; s.stats.waves++;
    const n = b.mode;
    const norms = map.mons.filter(m => m.type === '普通'), elites = map.mons.filter(m => m.type === '精英'), boss = map.mons.find(m => m.type === '首领');
    const pick = a => ({ ...a[Math.floor(rnd() * a.length)] });
    b.mons = [];
    for (let i = 0; i < n; i++) b.mons.push(pick(norms));
    if (b.wave % 50 === 0) b.mons[0] = { ...boss };
    else if (b.wave % 10 === 0 && rnd() < 0.5) b.mons[0] = pick(elites);
    b.mons.forEach(m => { m.maxhp = m.hp; m.debuff = 0; m.debuffUntil = 0; });
    b.hp = this.attrs().hp; // 每波开始回满气血
    this.blog(`第 ${b.wave} 波：${b.mons.map(m => m.name).join('、')} 出现了`, 'sys');
    if (b.mons[0].type !== '普通') this.log(`第 ${b.wave} 波出现${b.mons[0].type}：${b.mons[0].name}`, b.mons[0].type === '首领' ? 'gold' : '');
  },
  hit(atk, def, cr, cdm) { let d = atk * atk / (atk + def); this._crit = rnd() < cr; if (this._crit) d *= cdm; return d; },
  onKill(m, quiet) {
    const s = this.s, realm = DATA.maps.find(x => x.id === s.battle.mapId).realm, d = DROP[m.type];
    const b = s.battle; if (!b.got) b.got = { stone: 0, yd: 0, sc: 0, kills: 0, t0: s.vsec }; if (!b.drops) b.drops = [];
    s.stone += m.stone; s.stats.kills++; b.got.stone += m.stone; b.got.kills++;
    let got = [];
    const drop = (t, q) => { b.drops.unshift({ t, q, realm, at: s.vsec }); if (b.drops.length > 6) b.drops.length = 6; };
    if (rnd() < d.yd) { for (let i = 0; i < d.ydN; i++) { const q = rollQ(d.q); s.yaodan[realm][q]++; b.got.yd++; drop('妖丹', q); got.push(Q_NAMES[q] + '品妖丹'); } }
    if (rnd() < d.sc) { const q = rollQ(d.q); s.shoucai[realm][q]++; b.got.sc++; drop('兽材', q); got.push(Q_NAMES[q] + '品兽材'); }
    this.blog(`你击败了${m.name}，获得 灵石 ${m.stone}${got.length ? '、' + got.join('、') : ''}`, 'kill');
    if (!quiet && (m.type !== '普通' || got.some(g => g[0] === '紫' || g[0] === '金'))) this.log(`击杀${m.name}，获得 灵石 ${m.stone}${got.length ? '、' + got.join('、') : ''}`, m.type === '首领' ? 'gold' : '');
  },
  battleStep(quiet) {
    const s = this.s, b = s.battle; if (!b) return;
    this._q = !!quiet;
    if (b.mode === 4 && s.vsec >= s.incenseUntil) { b.mode = 3; if (!quiet) this.log('引魔香燃尽，切回每波 3 只', ''); }
    if (b.deadUntil) { if (s.vsec >= b.deadUntil) { b.deadUntil = 0; this.spawn(); } return; }
    const a = this.attrs();
    const alive = () => b.mons.filter(m => m.hp > 0);
    if (!alive().length) { this.spawn(); return; }
    const buf = s.vsec < b.buffUntil ? 1 + b.buff : 1;
    const isFa = s.path === '法修';
    // 法宝
    ['法宝1', '法宝2', '法宝3'].forEach(sl => {
      const it = s.gear.find(g => g.id === s.equip[sl]); if (!it) return;
      if ((b.cds[sl] || 0) > s.vsec) return;
      const t = this.treasure(it); b.cds[sl] = s.vsec + t.cool;
      const tg = alive()[0]; if (!tg) return;
      const atk = isFa ? a.ma : a.pa;
      if (t.type === '符' || t.type === '鼎' || t.type === '葫芦') {
        const targets = t.type === '葫芦' ? alive() : [tg];
        targets.forEach(m => {
          const def = (isFa ? m.md : m.pd) * (s.vsec < m.debuffUntil ? 1 - m.debuff : 1);
          let d = (t.mul * atk * atk / (atk + def) + t.flat) * (1 + a.fz) * buf;
          const cr = rnd() < a.cr; if (cr) d *= a.cdm;
          m.hp -= d; this.blog(`${cr ? '会心！' : ''}${this.gearDef(it).name}对${m.name}造成 ${fmt(d)} 点伤害`, 'tre');
        });
      } else if (t.type === '盘') { b.shield = a.mp * t.pct; b.shieldUntil = s.vsec + t.dur; this.blog(`${this.gearDef(it).name}化出护盾 ${fmt(b.shield)}`, 'tre'); }
      else if (t.type === '链') { tg.debuff = t.pct; tg.debuffUntil = s.vsec + t.dur; this.blog(`${this.gearDef(it).name}锁住${tg.name}，防御 -${Math.round(t.pct * 100)}%`, 'tre'); }
      else if (t.type === '鼓') { b.buff = t.pct; b.buffUntil = s.vsec + t.dur; this.blog(`${this.gearDef(it).name}激荡，伤害 +${Math.round(t.pct * 100)}%`, 'tre'); }
    });
    // 普攻（神通暂未开放：法修普攻按法攻对法防，体修按物攻对物防）
    const tg = alive()[0];
    if (tg) {
      const atk = isFa ? a.ma : a.pa;
      const def = (isFa ? tg.md : tg.pd) * (s.vsec < tg.debuffUntil ? 1 - tg.debuff : 1);
      const d0 = this.hit(atk, def, a.cr, a.cdm) * buf; tg.hp -= d0;
      this.blog(`${this._crit ? '会心：' : ''}你对${tg.name}造成 ${fmt(d0)} 点伤害`, this._crit ? 'crit' : '');
    }
    b.mons.forEach(m => { if (m.hp <= 0 && !m.dead) { m.dead = true; this.onKill(m, quiet); } });
    // 怪物攻击（每 2 秒）
    if (s.vsec % CFG.MON_ATK_INTERVAL === 0) {
      alive().forEach(m => {
        let d = this.hit(m.pa, a.pd, m.cr, m.cd);
        if (s.vsec < b.shieldUntil && b.shield > 0) { const ab = Math.min(b.shield, d); b.shield -= ab; d -= ab; }
        b.hp -= d; this.blog(`${m.name}对你造成 ${fmt(d)} 点伤害`, 'hurt');
      });
      if (b.hp <= 0) this.blog(`你被击败了，${CFG.REVIVE} 秒后复活`, 'hurt');
      if (b.hp <= 0) { b.deadUntil = s.vsec + CFG.REVIVE; if (!quiet) this.log(`第 ${b.wave} 波被打败，${CFG.REVIVE} 秒后复活`, 'bad'); }
    }
  },

  // ---------- 主循环 ----------
  step(quiet) {
    const s = this.s;
    s.vsec++;
    s.tickAcc++;
    if (s.tickAcc >= CFG.TICK) { s.tickAcc = 0; this.addExp(this.perTick()); }
    this.battleStep(quiet);
    this.craftStep(quiet);
  },
  // 追帧：返回本次推进的秒数（离线时上限 28 小时）
  catchUp() {
    const s = this.s, now = Date.now(), realGap = now - s.lastReal;
    let steps = Math.floor(realGap / 1000 * s.speed);
    if (steps <= 0) return 0;
    const capped = Math.min(steps, CFG.OFFLINE_CAP);
    s.lastReal += steps * 1000 / s.speed;
    if (realGap > 15000) { // 离开超过 15 秒：离线结算
      const before = { exp: this.totalExp(), stone: s.stone, kills: s.stats.kills, layer: s.layer };
      for (let i = 0; i < capped; i++) this.step(true);
      return { offline: capped, wasted: steps - capped, before };
    }
    for (let i = 0; i < capped; i++) this.step(false);
    return capped;
  },
  totalExp() { let t = this.s.exp; for (let i = 0; i < this.s.layer; i++) t += L[i].need; return t; },
};
