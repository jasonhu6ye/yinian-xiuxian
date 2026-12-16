// 一念修仙：界面
const UI = {
  tab: '洞府',
  pjSel: [],          // 突破时选中的破境丹品质
  lastSave: 0,
  TABS: ['洞府', '刷怪', '炼丹', '锻造', '背包', '坊市', '存档'],
};
const $ = id => document.getElementById(id);
const S = () => G.s;
const icon = (t, r, q) => Icons.get(t, r, q, S() && S().path);
const timeStr = sec => { sec = Math.max(0, Math.ceil(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}时${m}分` : m ? `${m}分${s}秒` : `${s}秒`; };
const pct = v => (v * 100).toFixed(v < 0.1 ? 1 : 0) + '%';

function renderTop() {
  const s = S(), l = G.layer(), a = G.attrs();
  const need = l.need, p = Math.min(1, s.exp / need);
  $('top').innerHTML = `<div class="bar">
    <span class="name">${s.name}</span><span class="tag">${s.path}</span>
    <span class="kv">境界 <b>${l.n}</b></span>
    <span class="kv">战力 <b>${fmt(a.power)}</b></span>
    <span class="kv">灵石 <b>${fmt(s.stone)}</b></span>
    <span class="kv">道龄 <b>${G.daoYears()}</b> 年</span>
    <span class="kv">开服第 <b>${G.serverDay()}</b> 天</span>
    ${s.speed > 1 ? `<span class="kv" style="color:var(--bad)">测试加速 ×${s.speed}</span>` : ''}
    <div class="prog"><div style="width:${p * 100}%"></div></div>
    <span class="kv">修为 <b>${fmt(s.exp)}</b> / ${fmt(need)}　每周天 +${(G.perTick()).toFixed(1)}　下个周天 ${CFG.TICK - s.tickAcc} 秒</span>
  </div>`;
}
function renderTabs() {
  $('tabs').innerHTML = UI.TABS.map(t => `<button data-act="tab" data-v="${t}" class="${t === UI.tab ? 'on' : ''}">${t}</button>`).join('');
}
function renderLog() {
  $('log').innerHTML = S().log.slice(0, 60).map(e => `<div class="${e.cls}">${e.msg}</div>`).join('');
}

// ---------- 洞府 ----------
function pDongfu() {
  const s = S(), l = G.layer(), a = G.attrs(), c = G.canBreak();
  let html = `<div class="scene"><img src="assets/dongfu-scene.png" alt="洞府"><div class="over">
    <div class="big">${l.n}</div><div>打坐中　灵气吸收率 ${pct(l.ab)}　洞府灵气 ${l.lq}/周天</div></div></div>`;
  // 突破
  if (G.isRealmEnd(s.layer)) {
    const to = c.to || (L[s.layer + 1] || {}).r;
    let body = '';
    if (!c.ok) body = `<div class="muted">${c.why}</div>`;
    else {
      const have = s.pj[to] || [0, 0, 0, 0, 0];
      const sel = UI.pjSel;
      const pjRow = PILL_PJ[to] ? `<div class="muted" style="margin:6px 0">选择破境丹（最多 ${PJ_MAX} 颗，点击添加）</div><div class="grid">${[0,1,2,3,4].map(q => {
        const used = sel.filter(x => x === q).length;
        return `<div class="slot" data-act="pjAdd" data-v="${q}">${icon('破境丹', to, q)}<span class="cnt">${have[q] - used}</span><div class="nm q${q}">${Q_NAMES[q]}品 +${pct(PJ_RATE[q])}</div></div>`;
      }).join('')}</div><div class="row" style="margin-top:6px">已选：${sel.map(q => `<span class="q${q}">${Q_NAMES[q]}品</span>`).join('、') || '无'} <button class="btn sm ghost" data-act="pjClear">清空</button></div>` : '';
      body = `${pjRow}<div class="row" style="margin-top:10px"><b>成功率 ${pct(G.breakRate(sel))}</b><button class="btn" data-act="break">冲击${to}</button></div>`;
    }
    html += `<div class="card" style="margin-top:12px"><h3>突破${to ? '：' + to : ''}</h3>${body}</div>`;
  }
  // 修为丹
  const realms = REALMS.slice(1, ri(G.realm()) + 1);
  const left = G.pillLeft();
  html += `<div class="card" style="margin-top:12px"><h3>修为丹 <span class="muted">今天还能服 ${left} 颗</span></h3>`;
  const any = realms.some(r => s.pills[r].some(n => n > 0));
  html += any ? `<div class="grid">${realms.flatMap(r => [0,1,2,3,4].filter(q => s.pills[r][q] > 0).map(q =>
    `<div class="slot" data-act="eat" data-r="${r}" data-q="${q}" title="服用：修为 +${fmt(pillValue(r, q))}">${icon('修为丹', r, q)}<span class="cnt">${s.pills[r][q]}</span><div class="nm q${q}">${Q_NAMES[q]}品${PILL_XW[r]}</div></div>`)).join('')}</div>`
    : `<div class="muted">还没有修为丹。去刷怪拿妖丹，再到炼丹炉炼制。</div>`;
  html += `</div>`;
  // 属性
  html += `<div class="card"><h3>属性</h3><table class="t">
    <tr><td>气血</td><td>${fmt(a.hp)}</td><td>真元</td><td>${fmt(a.mp)}</td></tr>
    <tr><td>物攻</td><td>${fmt(a.pa)}</td><td>法攻</td><td>${fmt(a.ma)}</td></tr>
    <tr><td>物防</td><td>${fmt(a.pd)}</td><td>法防</td><td>${fmt(a.md)}</td></tr>
    <tr><td>会心</td><td>${pct(a.cr)}</td><td>会心倍率</td><td>${pct(a.cdm)}</td></tr>
    <tr><td>法宝增伤</td><td>${pct(a.fz)}</td><td>法宝减伤</td><td>${pct(a.fj)}</td></tr>
    <tr><td>怪物伤害加成</td><td>0%</td><td>神通增伤 / 减伤</td><td>0% / 0%</td></tr></table>
    <div class="muted" style="margin-top:6px">怪物伤害加成以后由古宝、功法提供；神通暂未开放。</div></div>`;
  return html;
}

// ---------- 刷怪 ----------
function pBattle() {
  const s = S(), b = s.battle;
  let html = '';
  if (b) {
    const map = DATA.maps.find(m => m.id === b.mapId), a = G.attrs();
    const incLeft = s.incenseUntil - s.vsec;
    html += `<div class="card"><h3>${map.name} <span class="muted">${map.realm}${map.stage !== '—' ? map.stage : ''}　第 ${b.wave} 波</span></h3>
      <div class="row">每波：${[1,2,3,4].map(n => `<button class="btn sm ${b.mode === n ? '' : 'ghost'}" data-act="mode" data-v="${n}">${n} 只</button>`).join('')}
      <span class="muted">引魔香 ${s.incense} 个${incLeft > 0 ? `，剩 ${timeStr(incLeft)}` : ''}（4 只一波需要）</span>
      <button class="btn sm ghost" data-act="stop">停止刷怪</button></div>
      <div style="margin-top:10px"><b>${s.name}</b> ${b.deadUntil ? `<span style="color:var(--bad)">被打败，${timeStr(b.deadUntil - s.vsec)}后复活</span>` : ''}
      <div class="hpbar me"><div style="width:${Math.max(0, b.hp / a.hp * 100)}%"></div></div>
      <div class="muted">气血 ${fmt(Math.max(0, b.hp))} / ${fmt(a.hp)}${s.vsec < b.shieldUntil && b.shield > 0 ? `　护盾 ${fmt(b.shield)}` : ''}${s.vsec < b.buffUntil ? `　激荡 +${pct(b.buff)}` : ''}</div></div>
      <div class="row" style="margin-top:6px">${['法宝1','法宝2','法宝3'].map(sl => {
        const it = s.gear.find(g => g.id === s.equip[sl]); if (!it) return `<span class="muted">${sl}：空</span>`;
        const cd = (b.cds[sl] || 0) - s.vsec;
        return `<span>${G.gearDef(it).name} <span class="muted">${cd > 0 ? '冷却 ' + cd + ' 秒' : '就绪'}</span></span>`;
      }).join('　')}</div>
      <div style="margin-top:8px">${b.mons.map(m => `<div class="mon ${m.type} ${m.hp <= 0 ? 'dead' : ''}"><b>${m.name}</b> <span class="muted">${m.type}</span>
        <div class="hpbar"><div style="width:${Math.max(0, m.hp / m.maxhp * 100)}%"></div></div><div class="muted">${fmt(Math.max(0, m.hp))} / ${fmt(m.maxhp)}</div></div>`).join('')}</div>
      <div class="muted" style="margin-top:6px">每第 10 波可能出精英，每第 50 波必出首领。累计击杀 ${fmt(s.stats.kills)}。</div></div>`;
  }
  html += `<div class="card"><h3>选择地图</h3><table class="t"><tr><th>地图</th><th>等级</th><th>首领</th><th></th></tr>${G.mapsOpen().map(m =>
    `<tr><td>${m.name}</td><td>${m.realm}${m.stage !== '—' ? m.stage : ''}</td><td>${m.mons.find(x => x.type === '首领').name}</td><td><button class="btn sm" data-act="fight" data-v="${m.id}">${b && b.mapId === m.id ? '重进' : '进入'}</button></td></tr>`).join('')}</table>
    <div class="muted" style="margin-top:6px">刷怪会一直进行到你停止，离线时也会继续（最多 28 小时）。</div></div>`;
  return html;
}

// ---------- 炼丹 / 锻造 ----------
function furnaceCard(which) {
  const s = S(), lv = s.furnace[which], p = FURNACE_P[lv - 1];
  const nm = which === 'alch' ? '炼丹炉' : '锻造炉';
  return `<div class="card"><h3>${nm} ${lv} 级</h3>
    <div class="row">${p.map((v, q) => `<span class="q${q}">${Q_NAMES[q]} ${v}%</span>`).join('　')}</div>
    <div class="row" style="margin-top:8px">保底值 <b>${s.pity[which]}</b> / ${PITY_MAX}
      <span class="muted">（蓝品材料 +1、紫品 +5、金品 +20，满 100 下次必出紫 80% / 金 20%）</span></div>
    <div class="row" style="margin-top:8px">${lv < 10 ? `<button class="btn sm" data-act="upf" data-v="${which}" ${s.stone < FURNACE_COST[lv] ? 'disabled' : ''}>升到 ${lv + 1} 级（${fmt(FURNACE_COST[lv])} 灵石）</button>` : '<span class="muted">已满级</span>'}
      <span class="muted">失败率：白品材料 10%、绿品 7%、蓝品 5%，紫金不会失败；失败会损耗材料。</span></div></div>`;
}
function matRealms() { return REALMS.slice(1, Math.max(2, ri(G.realm()) + 1)).filter(r => r !== '返虚'); }
function pAlch() {
  const s = S();
  let html = furnaceCard('alch');
  for (const r of matRealms()) {
    const have = s.yaodan[r];
    html += `<div class="card"><h3>${r}妖丹</h3><div class="grid">${[0,1,2,3,4].map(q => `<div class="slot">${icon('妖丹', r, q)}<span class="cnt">${have[q]}</span><div class="nm q${q}">${Q_NAMES[q]}品</div></div>`).join('')}</div>`;
    const kinds = [['修为', PILL_XW[r]], ['破境', PILL_PJ[REALMS[ri(r) + 1]]]].filter(k => k[1]);
    for (const [kind, nm] of kinds) {
      const key = G.recipeKey('pill', r, kind), price = G.recipePrice('pill', r, kind);
      html += `<div class="row" style="margin-top:8px">${icon(kind === '修为' ? '修为丹' : '破境丹', kind === '修为' ? r : REALMS[ri(r) + 1], 2)} <b>${nm}</b>`;
      if (!s.unlocked[key]) html += `<button class="btn sm" data-act="buy" data-k="pill" data-r="${r}" data-t="${kind}" ${s.stone < price ? 'disabled' : ''}>买丹方（${fmt(price)} 灵石）</button>`;
      else html += [0,1,2,3,4].map(q => `<button class="btn sm ${have[q] >= CFG.MAT_PER_CRAFT ? '' : 'ghost'}" data-act="alch" data-r="${r}" data-t="${kind}" data-q="${q}" ${have[q] < CFG.MAT_PER_CRAFT ? 'disabled' : ''}>用${Q_NAMES[q]}品×30</button>`).join('');
      html += `</div>`;
    }
    html += `</div>`;
  }
  return html;
}
function forgeTypes() {
  const p = PATH_TYPES[S().path];
  return [...p.武器, ...p.防具, ...p.饰品, ...p.法宝];
}
function pForge() {
  const s = S();
  let html = furnaceCard('forge');
  for (const r of matRealms()) {
    const have = s.shoucai[r];
    html += `<div class="card"><h3>${r}兽材</h3><div class="grid">${[0,1,2,3,4].map(q => `<div class="slot">${icon('兽材', r, q)}<span class="cnt">${have[q]}</span><div class="nm q${q}">${Q_NAMES[q]}品</div></div>`).join('')}</div>
      <table class="t" style="margin-top:8px">`;
    for (const t of forgeTypes()) {
      const def = DATA.gear.find(g => g.realm === r && g.type === t && (g.path === s.path || g.path === '通用'));
      if (!def) continue;
      const key = G.recipeKey('gear', r, t), price = G.recipePrice('gear', r, t);
      html += `<tr><td style="width:70px">${icon(t, r, 2)}</td><td><b>${def.name}</b><div class="muted">${t}</div></td><td>`;
      if (!s.unlocked[key]) html += `<button class="btn sm" data-act="buy" data-k="gear" data-r="${r}" data-t="${t}" ${s.stone < price ? 'disabled' : ''}>买图纸（${fmt(price)} 灵石）</button>`;
      else html += [0,1,2,3,4].map(q => `<button class="btn sm ${have[q] >= CFG.MAT_PER_CRAFT ? '' : 'ghost'}" data-act="forge" data-r="${r}" data-t="${t}" data-q="${q}" ${have[q] < CFG.MAT_PER_CRAFT ? 'disabled' : ''}>${Q_NAMES[q]}×30</button>`).join(' ');
      html += `</td></tr>`;
    }
    html += `</table></div>`;
  }
  return html;
}

// ---------- 背包 ----------
function statLine(it) {
  const st = G.itemStats(it), N = { hp: '气血', mp: '真元', pa: '物攻', ma: '法攻', pd: '物防', md: '法防', cr: '会心', cdm: '会心倍率', fz: '法宝增伤', fj: '法宝减伤' };
  const parts = Object.entries(st).map(([k, v]) => `${N[k]} +${['cr', 'cdm', 'fz', 'fj'].includes(k) ? pct(v) : fmt(v)}`);
  const d = G.gearDef(it);
  if (d.cool) { const t = G.treasure(it); parts.push(`冷却 ${t.cool} 秒`); }
  return parts.join('，');
}
function pBag() {
  const s = S();
  let html = `<div class="card"><h3>已装备</h3><div class="grid">${SLOTS.map(sl => {
    const it = s.gear.find(g => g.id === s.equip[sl]);
    return it ? `<div class="slot" data-act="uneq" data-v="${sl}" title="${statLine(it)}">${icon(it.type, it.realm, it.q)}<div class="nm q${it.q}">${G.gearDef(it).name}</div><div class="muted">${sl}</div></div>`
      : `<div class="slot"><svg viewBox="0 0 64 64" class="icon"><rect x="2" y="2" width="60" height="60" rx="10" fill="#efe8d8" stroke="#d8ccb2" stroke-dasharray="4 3"/></svg><div class="muted">${sl}</div></div>`;
  }).join('')}</div><div class="muted" style="margin-top:6px">点已装备的物品可以卸下。</div></div>`;
  const list = s.gear.filter(g => !Object.values(s.equip).includes(g.id)).sort((a, b) => ri(b.realm) - ri(a.realm) || b.q - a.q);
  html += `<div class="card"><h3>装备和法宝（${list.length}）</h3>${list.length ? `<table class="t">${list.map(it => `<tr><td style="width:70px">${icon(it.type, it.realm, it.q)}</td>
    <td><b class="q${it.q}">${Q_NAMES[it.q]}品${G.gearDef(it).name}</b><div class="muted">${it.realm} · ${it.type}</div><div class="muted">${statLine(it)}</div></td>
    <td><button class="btn sm" data-act="eq" data-v="${it.id}">装备</button> <button class="btn sm ghost" data-act="drop" data-v="${it.id}">丢弃</button></td></tr>`).join('')}</table>` : '<div class="muted">还没有装备。去锻造炉锻造。</div>'}</div>`;
  // 材料与丹药总览
  const cell = (t, r, q, n, nm) => `<div class="slot">${icon(t, r, q)}<span class="cnt">${n}</span><div class="nm q${q}">${nm}</div></div>`;
  let mats = '';
  mats += cell('灵石', '练气', 2, fmt(s.stone), '灵石');
  mats += cell('引魔香', '练气', 3, s.incense, '引魔香');
  for (const r of REALMS.slice(1)) for (let q = 0; q < 5; q++) {
    if (s.yaodan[r][q]) mats += cell('妖丹', r, q, s.yaodan[r][q], `${Q_NAMES[q]}品${r}妖丹`);
    if (s.shoucai[r][q]) mats += cell('兽材', r, q, s.shoucai[r][q], `${Q_NAMES[q]}品${r}兽材`);
    if (s.pills[r][q]) mats += cell('修为丹', r, q, s.pills[r][q], `${Q_NAMES[q]}品${PILL_XW[r]}`);
    if (s.pj[r][q]) mats += cell('破境丹', r, q, s.pj[r][q], `${Q_NAMES[q]}品${PILL_PJ[r]}`);
  }
  html += `<div class="card"><h3>物品</h3><div class="grid">${mats}</div></div>`;
  return html;
}

// ---------- 坊市 ----------
function pShop() {
  const s = S();
  const rows = DATA.recipes.filter(r => ri(r.realm) <= Math.max(1, ri(G.realm())) && (r.cat === '丹方' || r.cat.includes(s.path) || /物防甲|法防甲/.test(r.name)));
  return `<div class="card"><h3>丹方与图纸</h3><div class="muted">买一次就能炼这一种丹 / 锻造这一件的全部品质。返虚起的丹方和图纸不能用灵石买。</div>
    <table class="t" style="margin-top:8px">${rows.map(r => {
      let kind, type;
      if (r.cat === '丹方') { kind = 'pill'; const list = DATA.recipes.filter(x => x.cat === '丹方' && x.realm === r.realm); type = list[0] === r ? '修为' : '破境'; }
      else { kind = 'gear'; type = (r.name.match(/（(.+)）/) || [])[1]; if (/玉佩$/.test(type)) type = '玉佩'; }
      const got = s.unlocked[G.recipeKey(kind, r.realm, type)];
      return `<tr><td>${r.realm}</td><td>${r.name}</td><td>${fmt(r.price)} 灵石</td><td>${got ? '<span class="muted">已拥有</span>' : `<button class="btn sm" data-act="buy" data-k="${kind}" data-r="${r.realm}" data-t="${type}" ${s.stone < r.price ? 'disabled' : ''}>购买</button>`}</td></tr>`;
    }).join('')}</table></div>`;
}

// ---------- 存档 ----------
function pSave() {
  const s = S();
  return `<div class="card"><h3>存档</h3>
    <div class="note">存档每 10 秒自动保存在这台设备的浏览器里，同时写入两处（本地存储和数据库），每 5 分钟另存一份备份，共保留 5 份。读档时会自动选最新的完好存档。<br>
    换设备、清浏览器数据之前，请先导出存档。正式版会把存档保存在服务器上。</div>
    <div class="row" style="margin-top:10px">上次保存：${UI.lastSave ? new Date(UI.lastSave).toLocaleTimeString() : '尚未保存'}
      <button class="btn sm" data-act="saveNow">立即保存</button>
      <button class="btn sm" data-act="dl">下载存档文件</button>
      <button class="btn sm" data-act="exp">生成存档码</button></div>
    <textarea id="code" placeholder="存档码会显示在这里；也可以把存档码粘贴到这里导入" style="margin-top:10px"></textarea>
    <div class="row" style="margin-top:6px"><button class="btn sm" data-act="imp">用存档码导入</button>
      <label class="btn sm ghost">导入存档文件<input type="file" id="file" accept=".json" style="display:none"></label></div></div>
  <div class="card"><h3>测试工具</h3>
    <div class="muted">试玩用：加速会让修炼、刷怪、道龄、开服天数一起变快。正式版不会有这个。</div>
    <div class="row" style="margin-top:8px">${[1, 10, 60, 600].map(v => `<button class="btn sm ${s.speed === v ? '' : 'ghost'}" data-act="speed" data-v="${v}">×${v}</button>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn sm ghost" data-act="reset" style="color:var(--bad);border-color:var(--bad)">删除存档重新开始</button>
      <span class="muted">删除前会自动下载一份存档文件。</span></div></div>`;
}

function render(full) {
  if (!S()) return;
  document.body.classList.toggle('ti', S().path === '体修');
  renderTop(); renderLog();
  if (full) renderTabs();
  if (UI.tab === '存档' && !full) return;
  const P = { 洞府: pDongfu, 刷怪: pBattle, 炼丹: pAlch, 锻造: pForge, 背包: pBag, 坊市: pShop, 存档: pSave };
  $('panel').innerHTML = P[UI.tab]();
  if (UI.tab === '存档') $('file').onchange = onFile;
}

function save() { if (S() && Save.write(S())) UI.lastSave = Date.now(); }
function onFile(e) {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { const u = Save.importFileText(t); if (!u) return alertBox('存档文件损坏或格式不对'); loadState(u.state, '已从文件导入存档'); });
}
function alertBox(msg) { $('modalCard').innerHTML = `<p>${msg}</p><button class="btn" data-act="closeModal">好</button>`; $('modal').classList.remove('hidden'); }
function loadState(st, msg, keepTime) {
  G.s = Object.assign(newState(st.name, st.path), st);
  if (!keepTime) G.s.lastReal = Date.now(); // 导入的旧存档不补发离线收益
  save(); if (msg) G.log(msg, 'good'); render(true);
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const s = S(), d = el.dataset, act = d.act;
  switch (act) {
    case 'tab': UI.tab = d.v; render(true); return;
    case 'closeModal': $('modal').classList.add('hidden'); return;
    case 'path': {
      const name = ($('nm').value || '').trim() || '无名散修';
      G.s = newState(name, d.v); G.log(`${name}踏上${d.v}之路`, 'gold');
      $('modal').classList.add('hidden'); save(); render(true); return;
    }
  }
  if (!s) return;
  switch (act) {
    case 'pjAdd': { const to = G.canBreak().to; const used = UI.pjSel.filter(x => x === +d.v).length; if (UI.pjSel.length < PJ_MAX && s.pj[to] && s.pj[to][+d.v] > used) UI.pjSel.push(+d.v); break; }
    case 'pjClear': UI.pjSel = []; break;
    case 'break': G.doBreak(UI.pjSel); UI.pjSel = []; break;
    case 'eat': G.eatPill(d.r, +d.q); break;
    case 'fight': G.startBattle(+d.v); break;
    case 'stop': G.stopBattle(); break;
    case 'mode': G.setMode(+d.v); break;
    case 'upf': G.upgradeFurnace(d.v); break;
    case 'buy': G.buyRecipe(d.k, d.r, d.t); break;
    case 'alch': G.alchemy(d.r, d.t, +d.q); break;
    case 'forge': G.forge(d.r, d.t, +d.q); break;
    case 'eq': G.equipItem(+d.v); break;
    case 'uneq': G.unequip(d.v); break;
    case 'drop': G.discard(+d.v); break;
    case 'saveNow': save(); break;
    case 'dl': Save.download(s); return;
    case 'exp': { const c = Save.exportCode(s); $('code').value = c; try { navigator.clipboard.writeText(c); G.log('存档码已复制', 'good'); } catch (e) {} renderLog(); return; }
    case 'imp': { const u = Save.importCode($('code').value); if (!u) return alertBox('存档码无效或已损坏'); loadState(u.state, '已用存档码导入存档'); return; }
    case 'speed': s.speed = +d.v; s.lastReal = Date.now(); break;
    case 'reset':
      $('modalCard').innerHTML = `<p>确定删除存档重新开始吗？会先自动下载一份存档文件。</p><div class="row"><button class="btn" data-act="resetYes" style="background:var(--bad);border-color:var(--bad)">删除并重新开始</button><button class="btn ghost" data-act="closeModal">取消</button></div>`;
      $('modal').classList.remove('hidden'); return;
    case 'resetYes':
      Save.download(s); Save.wipe(); G.s = null; setTimeout(() => location.reload(), 800); return;
  }
  save(); render(true);
});

function showNewGame() {
  $('modalCard').innerHTML = `<h3>一念修仙</h3><p>道号：<input type="text" id="nm" maxlength="8" placeholder="无名散修"></p>
    <p class="muted">选择修炼方向（选定后不能更改）</p>
    <div class="pick"><div class="card fa" data-act="path" data-v="法修" style="color:#3f6fb0"><b>法修</b><div class="muted">扇为兵，符、盘、葫芦为宝</div></div>
    <div class="card ti" data-act="path" data-v="体修" style="color:#b2412f"><b>体修</b><div class="muted">剑为兵，鼎、链、鼓为宝</div></div></div>`;
  $('modal').classList.remove('hidden');
}

function loop() {
  if (!S()) return;
  const r = G.catchUp();
  if (r && r.offline) {
    const s = S();
    alertBox(`闭关结算：离开 ${timeStr(r.offline)}${r.wasted > 0 ? `（超出 28 小时的部分不计）` : ''}<br>修为 +${fmt(G.totalExp() - r.before.exp)}　灵石 +${fmt(s.stone - r.before.stone)}　击杀 ${fmt(s.stats.kills - r.before.kills)}${s.layer !== r.before.layer ? `<br>境界提升到 ${G.layer().n}` : ''}`);
    G.log(`闭关结算 ${timeStr(r.offline)}`, 'gold');
  }
  render(false);
}

(async function boot() {
  await Save.init();
  const got = await Save.load();
  if (got) { loadState(got.state, '', true); G.log(`读取存档（${new Date(got.at).toLocaleString()}）`, ''); loop(); }
  else showNewGame();
  setInterval(loop, 1000);
  setInterval(save, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.addEventListener('beforeunload', save);
  window.addEventListener('pagehide', save);
})();
