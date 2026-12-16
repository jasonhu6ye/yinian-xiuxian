// 一念修仙：界面
const UI = {
  tab: '洞府',
  forge: false,       // 丹炉页：false=炼丹 true=锻造
  pjSel: [],          // 突破时选中的破境丹品质
  lastSave: 0,
  sheet: null,        // 当前打开的弹层 { kind, ... }
  prev: {},           // 上一秒的状态，用来做飘字
  TABS: ['人物', '洞府', '历练', '丹炉', '行囊', '坊市', '存档'],
};
const $ = id => document.getElementById(id);
const S = () => G.s;
const icon = (t, r, q) => Icons.get(t, r, q, S() && S().path);
const timeStr = sec => { sec = Math.max(0, Math.ceil(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}时${m}分` : m ? `${m}分${s}秒` : `${s}秒`; };
const pct = v => (v * 100).toFixed(v < 0.1 && v > 0 ? 1 : 0) + '%';
const Q5 = [0, 1, 2, 3, 4];
const stoneTx = n => `<span class="price">${Art.stone()}${fmt(n)}</span>`;

// ---------- 头像：玩家上传，没有时显示道号首字 ----------
function myAvatar() {
  const s = S();
  if (s.avatar) return `<img class="avImg" src="${s.avatar}" alt="">`;
  return `<div class="avTx ${s.path === '体修' ? 'ti' : 'fa'}">${[...s.name][0] || '道'}</div>`;
}
function onAvatarFile(e) {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => {
    const N = 160, c = document.createElement('canvas'); c.width = c.height = N;
    const k = Math.min(img.width, img.height), g = c.getContext('2d');
    g.drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, N, N);
    S().avatar = c.toDataURL('image/jpeg', .85); URL.revokeObjectURL(url);
    G.log('更换了头像', 'good'); save(); render();
  };
  img.onerror = () => alertBox('这张图片读不出来，换一张试试');
  img.src = url;
}

// ---------- 顶部 ----------
function renderTop() {
  const s = S(), l = G.layer();
  $('top').innerHTML = `<div class="in"><div class="hud">
    <div class="ava" data-act="avatar" title="点击更换头像">${myAvatar()}<i class="avEdit">换</i></div><input type="file" id="avFile" accept="image/*" hidden>
    <div class="who"><div class="nm">${s.name}</div><div class="rl"><span id="hRealm">${l.n}</span> · ${s.path} · 道龄 <span id="hDao">${G.daoYears()}</span> 年</div></div>
    <div class="chips"><div class="chip">${Art.power()}<span id="hPow"></span></div><div class="chip">${Art.stone()}<span id="hStone"></span></div></div>
  </div>
  <div class="xpbar"><i id="hXp"></i></div><div class="xptx"><span id="hXpT"></span><span id="hDay"></span></div></div>`;
  $('avFile').onchange = onAvatarFile;
  liveTop();
}
function liveTop() {
  const s = S(), l = G.layer(), p = Math.min(1, s.exp / l.need);
  $('hRealm').textContent = l.n; $('hDao').textContent = G.daoYears();
  $('hPow').textContent = fmt(G.attrs().power); $('hStone').textContent = fmt(s.stone);
  $('hXp').style.width = (p * 100) + '%';
  $('hXpT').textContent = `修为 ${fmt(s.exp)} / ${fmt(l.need)}`;
  $('hDay').textContent = `开服第 ${G.serverDay()} 天${s.speed > 1 ? ` · 加速×${s.speed}` : ''}`;
}
function renderTabs() {
  $('tabs').innerHTML = UI.TABS.map(t => `<button data-act="tab" data-v="${t}" class="${t === UI.tab ? 'on' : ''}">${Art.nav(t)}<span>${t}</span></button>`).join('');
}

// ---------- 洞府（整屏场景） ----------
function pDongfu() {
  const l = G.layer();
  const motes = Array.from({ length: 14 }, (_, i) => {
    const x = 50 + (Math.random() - .5) * 80, y = 45 + Math.random() * 40;
    return `<i class="mote" style="left:${x}%;top:${y}%;--dx:${(50 - x) * 2}px;--dy:${-60 - Math.random() * 80}px;animation-delay:${(i * .37).toFixed(2)}s"></i>`;
  }).join('');
  return `<div class="scene" id="scene">
    <div class="realmTitle"><span id="dRealm">${l.r === '凡人' ? '凡人' : l.r}</span><small id="dLayer">${l.n}</small></div>
    <div class="aura" id="aura">${Art.aura(0)}</div>${motes}
    <div class="feed" id="feed"></div>
    <div class="side">
      <button class="seal" data-act="sheet" data-v="pill">${Art.seal('丹', ['#4f8a5f', '#1d3b26'])}服丹<i class="dot" id="dotPill" hidden></i></button>
      <button class="seal" data-act="sheet" data-v="attr">${Art.seal('身', ['#6a7fb0', '#22304f'])}属性</button>
      <button class="seal" data-act="sheet" data-v="log">${Art.seal('录', ['#8a6a3a', '#3a2812'])}记录</button>
    </div>
    <button class="btn gold big breakBtn" id="breakBtn" data-act="sheet" data-v="break" hidden>突 破</button>
    <div class="tickRing" id="tick"></div>
    <div class="statsBar"><div>每周天<b id="sPer"></b></div><div>吸收率<b id="sAb"></b></div><div>洞府灵气<b id="sLq"></b></div></div>
  </div>`;
}
function liveDongfu() {
  const s = S(), l = G.layer(), p = Math.min(1, s.exp / l.need);
  const ring = document.getElementById('xpRing');
  if (ring) ring.style.strokeDashoffset = 2 * Math.PI * 88 * (1 - p);
  $('dRealm').textContent = l.r; $('dLayer').textContent = l.n;
  $('sPer').textContent = '+' + fmt(G.perTick()); $('sAb').textContent = pct(l.ab); $('sLq').textContent = l.lq;
  const full = G.isRealmEnd(s.layer) && s.exp >= l.need;
  $('tick').innerHTML = full ? '修为已满，可以突破' : `打坐中 · 下个周天 <b>${CFG.TICK - s.tickAcc}</b> 秒`;
  $('breakBtn').hidden = !full || s.layer === L.length - 1;
  $('dotPill').hidden = !(G.pillLeft() > 0 && REALMS.slice(1, ri(G.realm()) + 1).some(r => s.pills[r].some(n => n > 0)));
  $('feed').innerHTML = s.log.slice(0, 5).map(e => `<div class="${e.cls}">${e.msg}</div>`).join('');
}
// 把光环放到场景图里的蒲团上（图 1672×941，蒲团约在 63.4% / 47.7%）
function placeAura() {
  const sc = $('scene'), au = $('aura'); if (!sc || !au) return;
  const vw = sc.clientWidth, vh = sc.clientHeight, k = Math.max(vw / 1672, vh / 941), iw = 1672 * k, ih = 941 * k;
  const CX = .634, CY = .477;
  const px = iw > vw ? Math.min(1, Math.max(0, (CX * iw - vw / 2) / (iw - vw))) : .5;
  sc.style.backgroundPosition = `${px * 100}% center`;
  const x = CX * iw - (iw - vw) * px, y = CY * ih - (ih - vh) / 2, size = Math.min(320, Math.max(170, .16 * iw));
  au.style.left = x + 'px'; au.style.top = (y - size * .12) + 'px'; au.style.width = au.style.height = size + 'px';
  UI.auraY = y - size * .12;
}
window.addEventListener('resize', placeAura);
function floatText(txt) {
  const sc = $('scene'); if (!sc) return;
  const f = document.createElement('div'); f.className = 'float'; f.textContent = txt;
  f.style.left = $('aura').style.left; f.style.top = (UI.auraY - 40) + 'px';
  sc.appendChild(f); setTimeout(() => f.remove(), 1700);
}

// 洞府弹层
function shPill() {
  const s = S(), left = G.pillLeft(), realms = REALMS.slice(1, ri(G.realm()) + 1);
  const cells = realms.flatMap(r => Q5.filter(q => s.pills[r][q] > 0).map(q =>
    `<div class="slot" data-act="eat" data-r="${r}" data-q="${q}">${icon('修为丹', r, q)}<span class="cnt">${s.pills[r][q]}</span><div class="nm q${q}">${Q_NAMES[q]}品${PILL_XW[r]}</div><div class="muted">+${fmt(pillValue(r, q))}</div></div>`)).join('');
  return `<h3>服丹</h3><div class="row" style="justify-content:center;margin-bottom:10px">今日还能服用 <b class="big2">${left}</b> / ${CFG.PILL_DAILY} 颗</div>
    ${cells ? `<div class="grid">${cells}</div><div class="muted" style="margin-top:8px;text-align:center">点一下丹药即服用一颗</div>` : `<div class="emptyTip">还没有修为丹<br><span class="muted">去历练击杀妖兽取得妖丹，再到丹炉炼制</span></div>`}`;
}
function shAttr() {
  const a = G.attrs();
  const rows = [['气血', fmt(a.hp)], ['真元', fmt(a.mp)], ['物攻', fmt(a.pa)], ['法攻', fmt(a.ma)], ['物防', fmt(a.pd)], ['法防', fmt(a.md)], ['会心', pct(a.cr)], ['会心倍率', pct(a.cdm)],
    ['怪物伤害加成', '0%'], ['神通增伤', '0%'], ['神通减伤', '0%'], ['法宝增伤', pct(a.fz)], ['法宝减伤', pct(a.fj)]];
  return `<h3>属性</h3><div class="power"><small>战力</small> ${fmt(a.power)}</div>
    <div class="attrs">${rows.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>
    <div class="muted" style="margin-top:8px">怪物伤害加成以后由古宝、功法提供；神通暂未开放。</div>`;
}
function shLog() {
  return `<h3>修行记录</h3><div class="logList">${S().log.slice(0, 80).map(e => `<div class="${e.cls}">${e.msg}</div>`).join('') || '<div class="muted">暂无记录</div>'}</div>`;
}
function shBreak() {
  const s = S(), c = G.canBreak(), to = c.to || (L[s.layer + 1] || {}).r;
  let body = `<div class="brTo">${G.realm()} <span>→</span> ${to}</div>`;
  if (!c.ok) return `<h3>突破</h3>${body}<div class="emptyTip">${c.why}</div>`;
  const sel = UI.pjSel, have = s.pj[to] || [0, 0, 0, 0, 0];
  if (PILL_PJ[to]) body += `<div class="sub">服用${PILL_PJ[to]}（最多 ${PJ_MAX} 颗）</div><div class="grid">${Q5.map(q => {
    const used = sel.filter(x => x === q).length;
    return `<div class="slot ${used ? 'sel' : ''}" data-act="pjAdd" data-v="${q}">${icon('破境丹', to, q)}<span class="cnt">${have[q] - used}</span><div class="nm q${q}">${Q_NAMES[q]}品</div><div class="muted">+${pct(PJ_RATE[q])}</div></div>`;
  }).join('')}</div><div class="row" style="margin-top:8px;justify-content:center">已选：${sel.map(q => `<span class="q${q}">${Q_NAMES[q]}品</span>`).join('、') || '无'} ${sel.length ? '<button class="btn sm ghost" data-act="pjClear">清空</button>' : ''}</div>`;
  body += `<div class="rate">成功率 <b>${pct(G.breakRate(sel))}</b></div>
    <div style="text-align:center"><button class="btn gold big" data-act="break">冲击${to}</button></div>
    <div class="muted" style="text-align:center;margin-top:6px">失败不扣修为，${BREAK[to].cd / 60} 分钟后可再次突破</div>`;
  return `<h3>突破</h3>${body}`;
}

// ---------- 历练（圆形头像阵型） ----------
const RING_C = 2 * Math.PI * 46;
const FOE_ANG = { 1: [-90], 2: [-90, 90], 3: [-90, 35, 145], 4: [-90, 0, 90, 180] };
function medal(inner, cls, id) {
  return `<div class="med ${cls || ''}"><svg class="hring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="trk"/><circle cx="50" cy="50" r="46" class="arc" ${id ? `id="${id}"` : ''} stroke-dasharray="${RING_C}" stroke-dashoffset="0" transform="rotate(-90 50 50)"/></svg><div class="por">${inner}</div></div>`;
}
function zhen() {
  const t = '乾坤震巽坎离艮兑';
  return `<svg viewBox="0 0 200 200"><g fill="none" stroke="#f0d79a"><circle cx="100" cy="100" r="96" stroke-width="1.5" opacity=".7"/><circle cx="100" cy="100" r="84" stroke-width="1" stroke-dasharray="3 5" opacity=".7"/><circle cx="100" cy="100" r="62" stroke-width="1.2" opacity=".5"/>
  <path d="${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `M${100 + 62 * Math.cos(a)} ${100 + 62 * Math.sin(a)} L${100 + 84 * Math.cos(a)} ${100 + 84 * Math.sin(a)}`; }).join(' ')}" stroke-width="1" opacity=".6"/></g>
  ${[...t].map((c, i) => { const a = i * Math.PI / 4 + Math.PI / 8; return `<text x="${100 + 73 * Math.cos(a)}" y="${100 + 73 * Math.sin(a) + 4}" text-anchor="middle" font-size="11" fill="#f0d79a" opacity=".8" font-family="Ma Shan Zheng,KaiTi,serif">${c}</text>`; }).join('')}</svg>`;
}
function pBattle() {
  const s = S(), b = s.battle;
  if (!b) return pMapSelect();
  const map = DATA.maps.find(m => m.id === b.mapId);
  UI.prev.wave = null; UI.prev.cds = {}; UI.prev.meHp = null; UI.prev.blTop = null;
  return `<div class="bt3">
    <div class="b3card">
      <div class="b3head"><span class="b3map">${map.name}</span><span class="muted2">${map.realm}${map.stage !== '—' ? map.stage : ''}</span><span class="b3wave" id="bWave"></span></div>
      <div class="b3vs" id="stage">
        <div class="fc pc" id="heroW"><div class="fcP">${medal(myAvatar(), 'hero', 'meArc')}</div><div class="fcT"><b>${s.name}</b><span>${s.path}</span></div>
          <div class="bar hp"><b class="lag" id="bMeL"></b><i id="bMe"></i><span id="bMeN"></span></div>
          <div class="bar mp"><i id="bMp"></i><span id="bMpN"></span></div>
          <div class="atk"><span>出手</span><div class="at"><i id="tMe"></i></div><span>1.0 秒</span></div>
          <div class="st3" id="bMeT"></div></div>
        <div class="fc fo" id="foeCard"></div>
      </div>
      <div class="others" id="others"></div>
      <div class="tre" id="tre"></div>
      <div class="b3stats" id="loot"></div>
      <div class="b3btns">
        <button class="b3b on" data-act="sheet" data-v="maps">换地图</button>
        <button class="b3b" data-act="modeNext">每波 <b id="modeN">${b.mode}</b> 只</button>
        <button class="b3b" data-act="stop">撤退</button>
      </div>
      <div class="muted2 b3tip" id="bInc"></div>
    </div>
    <div class="b3card"><div class="b3log-t">战斗记录</div><div class="b3log" id="blog"></div></div>
  </div>`;
}
function replay(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function battleFx(e) {
  const me = $('heroW'), fc = $('foeCard'); if (!me || !fc) return;
  const num = (e.m.match(/造成 ([\d.,万亿]+) 点/) || [])[1];
  const crit = /会心/.test(e.m), fa = S().path === '法修';
  const hitFoe = () => {
    replay(fc, crit ? 'hitc' : 'hit');
    fxAt(fc.querySelector('.fcP'), 'slash ' + (fa ? 'fa' : 'ti') + (crit ? ' big' : ''), '<i></i><i></i>', 420);
    if (num) { const f = fxAt(fc, 'bnum' + (crit ? ' crit' : ''), (crit ? '会心 ' : '') + '-' + num, 1200); f.style.setProperty('--x', ((Math.random() - .5) * 40) + 'px'); }
    if (crit) replay(document.querySelector('.bt3 .b3card'), 'quake');
  };
  if (e.c === 'tre') {
    const nm = e.m.match(/^(?:会心！)?(\S+?)(对|化出|锁住|激荡)/); if (nm) fxAt(me, 'castT', nm[1], 1100);
    if (num) { shoot(me.querySelector('.fcP'), fc.querySelector('.fcP'), 'orb ' + (fa ? 'fa' : 'ti'), '', 300); setTimeout(hitFoe, 280); }
    else replay(me, 'buff');
  } else if (e.c === 'hurt' && num) {
    replay(fc, 'lungeL'); setTimeout(() => { replay(me, 'hurt'); const f = fxAt(me, 'bnum me', '-' + num, 1100); f.style.setProperty('--x', ((Math.random() - .5) * 30) + 'px'); fxAt(me.querySelector('.fcP'), 'slash foe', '<i></i>', 380); }, 160);
  } else if (e.c === 'hurt') replay(me, 'hurt');
  else if (e.c === 'kill') {
    UI.killUntil = Date.now() + 650; fc.classList.add('killed'); fxAt(fc, 'stamp', '斩', 700);
  } else if (num && /^(会心：)?你对/.test(e.m)) {
    replay(me, 'lungeR'); setTimeout(hitFoe, 150);
  } else if (e.c === 'sys') replay(fc, 'enter');
}
function foeCardHtml(m, realm) {
  return `<div class="fcP">${medal(Art.creature(m, realm), m.type, 'foeArc')}</div><div class="fcT"><b>${m.type !== '普通' ? `<em class="tag ${m.type}">${m.type}</em>` : ''}${m.name}</b><span>${m.type}</span></div>
    <div class="bar hp foehp"><b class="lag" id="fHpL"></b><i id="fHp"></i><span id="fHpN"></span></div>
    <div class="fcInfo">攻击 ${fmt(m.pa)} · 防御 ${fmt(m.pd)} · 会心 ${Math.round(m.cr * 100)}%</div>
    <div class="atk"><span>出手</span><div class="at"><i id="tFoe"></i></div><span>${CFG.MON_ATK_INTERVAL}.0 秒</span></div>`;
}
function liveBattle() {
  const s = S(), b = s.battle; if (!b || !$('foeCard')) return;
  const map = DATA.maps.find(m => m.id === b.mapId), a = G.attrs(), me = $('heroW'), fc = $('foeCard');
  const ti = b.mons.findIndex(m => m.hp > 0), tgt = ti >= 0 ? ti : 0, m = b.mons[tgt];
  if ((UI.prev.wave !== b.wave || UI.prev.tgt !== tgt || UI.prev.mapId !== b.mapId) && !(UI.killUntil > Date.now() && UI.prev.mapId === b.mapId)) {
    if (UI.prev.wave !== b.wave) UI.prev.hps = b.mons.map(x => x.hp);
    fc.className = "fc fo enter " + m.type; fc.innerHTML = foeCardHtml(m, map.realm);
    UI.prev.wave = b.wave; UI.prev.tgt = tgt; UI.prev.mapId = b.mapId;
  }
  // 命中反馈：按战斗记录里的新事件逐个播放
  const fresh = []; for (const e of G.bl) { if (e === UI.prev.blFx) break; fresh.push(e); }
  if (UI.prev.blFx !== undefined) fresh.reverse().slice(-8).forEach((e, k) => setTimeout(() => battleFx(e), k * 140));
  UI.prev.blFx = G.bl[0];
  const cm = b.mons[UI.prev.tgt] || m;
  if (!(UI.killUntil > Date.now())) { $('fHp').style.width = $('fHpL').style.width = Math.max(0, cm.hp / cm.maxhp * 100) + '%'; }
  $('foeArc').style.strokeDashoffset = RING_C * (1 - Math.max(0, m.hp / m.maxhp));
  $('meArc').style.strokeDashoffset = RING_C * (1 - Math.max(0, b.hp / a.hp));
  $('fHpN').textContent = `${fmt(Math.max(0, m.hp))} / ${fmt(m.maxhp)}`;
  $('bMe').style.width = $('bMeL').style.width = Math.max(0, b.hp / a.hp * 100) + '%';
  $('bMeN').textContent = `${fmt(Math.max(0, b.hp))} / ${fmt(a.hp)}`;
  $('bMp').style.width = '100%'; $('bMpN').textContent = `${fmt(a.mp)} / ${fmt(a.mp)}`;
  me.classList.toggle('down', !!b.deadUntil);
  const w = b.wave % 50 || 50;
  $('bWave').textContent = `第 ${b.wave} 波 · ${b.wave % 50 === 0 ? '首领战' : `${50 - w} 波后首领`}`;
  $('modeN').textContent = b.mode;
  const st = [];
  if (b.deadUntil) st.push(`<span class="st bad">重伤调息 ${timeStr(b.deadUntil - s.vsec)}</span>`);
  if (s.vsec < b.shieldUntil && b.shield > 0) st.push(`<span class="st sh">护盾 ${fmt(b.shield)}</span>`);
  if (s.vsec < b.buffUntil) st.push(`<span class="st bf2">激荡 +${pct(b.buff)}</span>`);
  $('bMeT').innerHTML = st.join('');
  $('others').innerHTML = b.mons.length > 1 ? `<span class="muted2">本波</span>` + b.mons.map((x, i) => `<div class="oc ${x.hp <= 0 ? 'dead' : ''} ${i === tgt ? 'cur' : ''}"><div class="ocp">${medal(Art.creature(x, map.realm), x.type)}</div><span>${x.name}</span><div class="bar hp sm"><i style="width:${Math.max(0, x.hp / x.maxhp * 100)}%"></i></div></div>`).join('') : '';
  $('tre').innerHTML = ['法宝1', '法宝2', '法宝3'].map(sl => {
    const it = s.gear.find(g => g.id === s.equip[sl]);
    if (!it) return `<div class="t"><div class="empty sm"></div><span>未装备</span></div>`;
    const t = G.treasure(it), cd = Math.max(0, (b.cds[sl] || 0) - s.vsec);
    return `<div class="t ${cd ? '' : 'ready'}">${icon(it.type, it.realm, it.q)}${cd > 0 ? `<div class="cd" style="--p:${cd / t.cool * 100}%">${cd}</div>` : ''}<span>${G.gearDef(it).name}</span></div>`;
  }).join('');
  const g = b.got || { stone: 0, yd: 0, sc: 0, kills: 0, t0: s.vsec }, el = Math.max(1, s.vsec - g.t0);
  $('loot').innerHTML = `<div>本次击杀 <b>${fmt(g.kills)}</b></div><div>灵石 <b>+${fmt(g.stone)}</b></div>
    <div>妖丹 <b>+${g.yd}</b> · 兽材 <b>+${g.sc}</b></div><div>每小时 <b>${fmt(g.kills / el * 3600)}</b> 只</div>`;
  const inc = s.incenseUntil - s.vsec;
  $('bInc').textContent = `引魔香 ${s.incense} 支${inc > 0 ? ` · 燃烧中，剩 ${timeStr(inc)}` : ' · 每波 4 只需点燃一支（30 分钟）'} · 本次历练 ${timeStr(el)}`;
  // 战斗记录
  const top = G.bl[0];
  if (top !== UI.prev.blTop) {
    UI.prev.blTop = top;
    const tm = t => { const d = new Date(t); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(v => String(v).padStart(2, '0')).join(':'); };
    $('blog').innerHTML = G.bl.slice(0, 40).map(e => `<div class="${e.c}"><span class="tm">${tm(e.t)}</span>${e.m}</div>`).join('') || '<div class="muted2">战斗开始……</div>';
  }
  UI.stepAt = UI.stepAt || Date.now();
}
// 出手进度条：每帧按真实时间推进
function atkLoop() {
  if (UI.tab === '历练' && S() && S().battle && $('tMe')) {
    const s = S(), sp = s.speed || 1, f = Math.min(1, (Date.now() - (s.lastReal || Date.now())) / (1000 / sp));
    $('tMe').style.width = (S().battle.deadUntil ? 0 : f * 100) + '%';
    const tf = $('tFoe'); if (tf) tf.style.width = (((s.vsec % CFG.MON_ATK_INTERVAL) + f) / CFG.MON_ATK_INTERVAL * 100) + '%';
  }
  requestAnimationFrame(atkLoop);
}
requestAnimationFrame(atkLoop);

function mapCard(m, cur) {
  const lineup = m.mons.map(x => `<span class="mm ${x.type}">${Art.creature(x, m.realm)}</span>`).join('');
  const boss = m.mons.find(x => x.type === '首领');
  return `<div class="mapc"><div class="mbg bgimg" style="background-image:url(assets/maps/${m.id}.jpg)"></div>
    <div class="mtx"><b>${m.name}</b><span>${m.realm}${m.stage !== '—' ? m.stage : ''} · 首领 ${boss.name}</span></div>
    <div class="lineup">${lineup}</div>
    <button class="btn sm ${cur ? 'ghost2' : 'gold'}" data-act="fight" data-v="${m.id}">${cur ? '重进' : '前往'}</button></div>`;
}
function pMapSelect() {
  return `<div class="card"><h3>选择历练之地</h3><div class="muted" style="text-align:center;margin-bottom:8px">历练会一直进行到你撤退，离线时也继续（最多 28 小时）<br>每第 10 波可能出精英，每第 50 波必出首领</div>
    ${G.mapsOpen().slice().reverse().map(m => mapCard(m)).join('')}</div>`;
}
function shMaps() {
  const b = S().battle;
  return `<h3>换个地方</h3>${G.mapsOpen().slice().reverse().map(m => mapCard(m, b && b.mapId === m.id)).join('')}`;
}
function fxAt(el, cls, html, ms) {
  const f = document.createElement('div'); f.className = cls; f.innerHTML = html; el.appendChild(f); setTimeout(() => f.remove(), ms || 1000); return f;
}
function centerOf(el, host) {
  const a = el.getBoundingClientRect(), h = host.getBoundingClientRect();
  return [a.left - h.left + a.width / 2, a.top - h.top + a.height / 2];
}
function shoot(fromEl, toEl, cls, html, dur, back) {
  const st = $('stage'); if (!st || !fromEl || !toEl) return;
  const [x1, y1] = centerOf(fromEl, st), [x2, y2] = centerOf(toEl, st);
  const f = fxAt(st, 'bolt ' + cls, html || '', dur * (back ? 2 : 1) + 50);
  f.style.left = x1 + 'px'; f.style.top = y1 + 'px';
  const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  const a = `translate(-50%,-50%) rotate(${ang}deg)`, b = `translate(calc(-50% + ${x2 - x1}px), calc(-50% + ${y2 - y1}px)) rotate(${ang}deg)`;
  if (f.animate) f.animate(back ? [{ transform: a + ' scale(.6)', opacity: .3 }, { transform: b + ' scale(1.25)', opacity: 1, offset: .5 }, { transform: a + ' scale(.6)', opacity: 0 }]
    : [{ transform: a + ' scale(.6)', opacity: .2 }, { opacity: 1, offset: .2 }, { transform: b + ' scale(1.1)', opacity: 1 }], { duration: dur * (back ? 2 : 1), easing: 'ease-in-out' });
}
function showBanner(txt, cls) {
  const bn = $('banner'); if (!bn) return;
  bn.className = 'banner ' + (cls || ''); bn.textContent = txt; void bn.offsetWidth; bn.classList.add('show');
}
function bigNum(el, v, crit, me) {
  const f = fxAt(el, 'bnum' + (crit ? ' crit' : '') + (me ? ' me' : ''), (me ? '-' : '') + fmt(v), 1200);
  f.style.setProperty('--x', ((Math.random() - .5) * 40).toFixed(0) + 'px');
}
// ---------- 丹炉 ----------
function matRealms() { return REALMS.slice(1, Math.max(2, ri(G.realm()) + 1)).filter(r => r !== '返虚'); }
function forgeTypes() { const p = PATH_TYPES[S().path]; return [...p.武器, ...p.防具, ...p.饰品, ...p.法宝]; }
function furnaceCard(which) {
  const s = S(), lv = s.furnace[which], p = FURNACE_P[lv - 1], QC = ['#9aa0a6', '#4caf50', '#3f7fe0', '#a866f0', '#eab04a'];
  return `<div class="card"><h3>${which === 'alch' ? '炼丹炉' : '锻造炉'}</h3>
    <div class="furnace">${Art.furnace(which, lv)}<div style="flex:1;min-width:0">
      <div class="lv">${lv} 级</div>
      <div class="probs">${p.map((v, q) => v ? `<i style="width:${v}%;background:${QC[q]}"></i>` : '').join('')}</div>
      <div class="plabels">${p.map((v, q) => `<span class="q${q}">${Q_NAMES[q]}${v}%</span>`).join('')}</div>
      <div class="muted" style="margin-top:6px">保底 ${s.pity[which]} / ${PITY_MAX}</div><div class="pity"><i style="width:${Math.min(100, s.pity[which])}%"></i></div>
    </div></div>
    <div class="row" style="margin-top:10px;justify-content:space-between">${lv < 10 ? `<button class="btn sm gold" data-act="upf" data-v="${which}" ${s.stone < FURNACE_COST[lv] ? 'disabled' : ''}>升到 ${lv + 1} 级</button>${stoneTx(FURNACE_COST[lv])}` : '<span class="muted">已满级</span>'}</div></div>`;
}
// 丹炉里能做的东西：{ kind, realm, type, name, iconT, iconR }
function craftables(forge) {
  const s = S(), out = [];
  for (const r of matRealms()) {
    if (!forge) {
      [['修为', PILL_XW[r], '修为丹', r], ['破境', PILL_PJ[REALMS[ri(r) + 1]], '破境丹', REALMS[ri(r) + 1]]].forEach(([t, nm, it, ir]) => {
        if (nm && s.unlocked[G.recipeKey('pill', r, t)]) out.push({ kind: 'pill', realm: r, type: t, name: nm, iconT: it, iconR: ir });
      });
    } else for (const t of forgeTypes()) {
      const def = DATA.gear.find(g => g.realm === r && g.type === t && (g.path === s.path || g.path === '通用'));
      if (def && s.unlocked[G.recipeKey('gear', r, t)]) out.push({ kind: 'gear', realm: r, type: t, name: def.name, iconT: t, iconR: r });
    }
  }
  return out;
}
const LV_CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const FURN_TIPS = { alch: ['凝神静气，候火成丹', '妖丹三十，方成一炉', '炉火愈旺，丹品愈佳', '蓝品以上材料可积攒保底'], forge: ['千锤百炼，方成利器', '兽材三十，可铸一件', '炉火愈旺，器品愈佳', '紫品以上兽材从不失手'] };
function pFurnace() {
  const s = S(), forge = UI.forge, which = forge ? 'forge' : 'alch', lv = s.furnace[which], pity = s.pity[which];
  const tips = FURN_TIPS[which], embers = Array.from({ length: 12 }, (_, i) => `<i class="ember" style="left:${30 + Math.random() * 40}%;animation-delay:${(i * .45).toFixed(2)}s;--dx:${(Math.random() - .5) * 120}px"></i>`).join('');
  return `<div class="room ${which}"><div class="bgimg" style="background-image:url(assets/rooms/${which}.jpg)"></div>
    <div class="seg2"><button class="${forge ? '' : 'on'}" data-act="seg" data-v="0">炼丹</button><button class="${forge ? 'on' : ''}" data-act="seg" data-v="1">锻造</button></div>
    <div class="rTitle">${forge ? '锻造炉' : '炼丹炉'} · ${LV_CN[lv - 1]}阶</div>
    <div class="pityBar"><i style="width:${Math.min(100, pity)}%"></i><span>保底 ${pity} / ${PITY_MAX}</span></div>
    <button class="rbtn l" data-act="sheet" data-v="furnInfo"><b>?</b><span>说明</span></button>
    <button class="rbtn r" data-act="sheet" data-v="furnUp"><b>升</b><span>升炉</span></button>
    <div class="bigF" id="bigF">${embers}<i class="smoke s1"></i><i class="smoke s2"></i><i class="smoke s3"></i>${Art.bigFurnace(which)}</div>
    <div class="tipBub" id="tipBub">${tips[Math.floor(Math.random() * tips.length)]}</div>
    <div id="jobBox"></div>
    <div class="rHint">炉子阶数越高，出好品质的概率越高</div>
  </div>`;
}
function liveFurnace() {
  const box = $('jobBox'); if (!box) return;
  const which = UI.forge ? 'forge' : 'alch', info = jobInfo(which), f = $('bigF');
  const state = !info ? 'idle' : info.j.finished ? 'done' : 'run';
  if (f) f.classList.toggle('brewing', state === 'run');
  $('tipBub').style.visibility = state === 'idle' ? 'visible' : 'hidden';
  if (state === 'idle') { if (box.dataset.st !== 'idle') box.innerHTML = `<button class="plaque" data-act="sheet" data-v="recipes">${UI.forge ? '选择图纸' : '选择丹方'}</button>`; }
  else if (state === 'done') {
    if (box.dataset.st !== 'done') { box.innerHTML = `<button class="plaque glow" data-act="sheet" data-v="craftDone">出 炉</button>`; if (box.dataset.st === 'run' && !UI.sheet) { UI.sheet = { kind: 'craftDone' }; renderSheet(); } }
  } else {
    const j = info.j, all = j.total * j.per, el = j.done * j.per + j.t;
    if (box.dataset.st !== 'run') box.innerHTML = `<div class="jobP"><div class="jt"><span id="jName"></span><span id="jLeft"></span></div><div class="jbar"><i id="jBar"></i><span id="jPct"></span></div>
      <div class="jt"><span id="jCnt"></span><button class="chipb red" data-act="stopCraft">停炉</button></div></div>`;
    $('jName').textContent = `正在${which === 'alch' ? '炼制' : '锻造'} ${info.name}`;
    $('jLeft').textContent = `剩余 ${timeStr(all - el)}`;
    $('jBar').style.width = (el / all * 100) + '%';
    $('jPct').textContent = `本炉 ${Math.floor(j.t / j.per * 100)}%`;
    $('jCnt').textContent = `第 ${Math.min(j.done + 1, j.total)} / ${j.total} 炉 · 已成 ${j.done - j.fail}${j.fail ? ` · 失败 ${j.fail}` : ''}`;
  }
  box.dataset.st = state;
}
function shRecipes() {
  const s = S(), forge = UI.forge, list = craftables(forge);
  if (!list.length) return `<h3>${forge ? '选择图纸' : '选择丹方'}</h3><div class="emptyTip">还没有${forge ? '图纸' : '丹方'}<br><button class="btn sm" data-act="tab" data-v="坊市" style="margin-top:8px">去坊市购买</button></div>`;
  return `<h3>${forge ? '选择图纸' : '选择丹方'}</h3><div class="grid">${list.map((c, i) => {
    const mats = (forge ? s.shoucai : s.yaodan)[c.realm], n = mats.reduce((a, v) => a + Math.floor(v / CFG.MAT_PER_CRAFT), 0);
    return `<div class="slot" data-act="craftOpen" data-v="${i}">${icon(c.iconT, c.iconR, 2)}${n ? `<span class="ok">可做 ${n}</span>` : ''}<div class="nm">${c.name}</div><div class="muted">${c.realm}</div></div>`;
  }).join('')}</div><div class="muted" style="margin-top:8px;text-align:center">点击查看所需材料</div>`;
}
function probBlock(which) {
  const lv = S().furnace[which], p = FURNACE_P[lv - 1], QC = ['#9aa0a6', '#4caf50', '#3f7fe0', '#a866f0', '#eab04a'];
  return `<div class="probs">${p.map((v, q) => v ? `<i style="width:${v}%;background:${QC[q]}"></i>` : '').join('')}</div>
    <div class="plabels">${p.map((v, q) => `<span class="q${q}">${Q_NAMES[q]}${v}%</span>`).join('')}</div>`;
}
function shFurnInfo() {
  const which = UI.forge ? 'forge' : 'alch';
  return `<h3>${UI.forge ? '锻造' : '炼丹'}说明</h3>
    <div class="sub">当前出品概率</div>${probBlock(which)}
    <div class="sub">配方</div><div>30 个同品质${UI.forge ? '兽材锻造 1 件装备或法宝' : '妖丹炼制 1 颗丹药'}，需要先在坊市买${UI.forge ? '图纸' : '丹方'}。</div>
    <div class="sub">失败</div><div>白品材料 10%、绿品 7%、蓝品 5%，紫品和金品不会失败。失败会损耗材料，但仍然积攒保底。</div>
    <div class="sub">保底</div><div>蓝品材料 +1，紫品 +5，金品 +20。满 100 时下一次必出紫品（80%）或金品（20%），扣 100 保留余数。炼丹和锻造的保底分开计算。</div>`;
}
function shFurnUp() {
  const s = S(), which = UI.forge ? 'forge' : 'alch', lv = s.furnace[which];
  const next = lv < 10 ? FURNACE_P[lv] : null, QC = ['#9aa0a6', '#4caf50', '#3f7fe0', '#a866f0', '#eab04a'];
  return `<h3>升炉</h3><div class="brTo">${LV_CN[lv - 1]}阶${next ? ` <span>→</span> ${LV_CN[lv]}阶` : ''}</div>
    <div class="sub">当前</div>${probBlock(which)}
    ${next ? `<div class="sub">升级后</div><div class="probs">${next.map((v, q) => v ? `<i style="width:${v}%;background:${QC[q]}"></i>` : '').join('')}</div><div class="plabels">${next.map((v, q) => `<span class="q${q}">${Q_NAMES[q]}${v}%</span>`).join('')}</div>
    <div style="text-align:center;margin-top:14px">${stoneTx(FURNACE_COST[lv])}　<button class="btn gold" data-act="upf" data-v="${which}" ${s.stone < FURNACE_COST[lv] ? 'disabled' : ''}>升 级</button></div>` : '<div class="emptyTip">已升到最高阶</div>'}`;
}
function shCraft() {
  const s = S(), c = UI.sheet.c, forge = c.kind === 'gear', mats = (forge ? s.shoucai : s.yaodan)[c.realm], N = CFG.MAT_PER_CRAFT;
  const matName = forge ? '兽材' : '妖丹';
  if (UI.sheet.q == null) { UI.sheet.q = Q5.slice().reverse().find(q => mats[q] >= N); if (UI.sheet.q == null) UI.sheet.q = 0; }
  const q = UI.sheet.q, ok = mats[q] >= N;
  let desc;
  if (!forge) desc = c.type === '修为' ? `服用后增加修为（白品 +${fmt(pillValue(c.realm, 0))}，每高一品翻倍）` : `突破到${c.iconR}时服用，提高成功率`;
  else { const it = { realm: c.realm, type: c.type, q: 2 }; desc = `${c.type} · 蓝品：${statLine(it)}`; }
  const which = forge ? 'forge' : 'alch', job = s.jobs && s.jobs[which], busy = job && !job.finished;
  const max = Math.floor(mats[q] / N); if (UI.sheet.n == null || UI.sheet.n > max) UI.sheet.n = Math.max(1, max); if (UI.sheet.n < 1) UI.sheet.n = 1;
  const n = UI.sheet.n, per = G.craftTime(c.realm);
  return `<h3>${c.name}</h3>
    <div class="dHead">${icon(c.iconT, c.iconR, 2)}<div><b>${c.name}</b><div class="muted">${desc}</div></div></div>
    <div class="sub">所需材料：同品质${c.realm}${matName} ×${N}</div>
    <div class="grid g5">${Q5.map(x => `<div class="slot ${x === q ? 'sel' : ''}" data-act="craftQ" data-v="${x}">${icon(matName, c.realm, x)}<div class="nm q${x}">${Q_NAMES[x]}品</div><div class="${mats[x] >= N ? 'have' : 'lack'}">${mats[x]}/${N}</div></div>`).join('')}</div>
    <div class="muted" style="text-align:center;margin:8px 0">${CRAFT_FAIL[q] ? `${Q_NAMES[q]}品材料失败率 ${pct(CRAFT_FAIL[q])}，失败会损耗材料` : `${Q_NAMES[q]}品材料不会失败`}</div>
    <div class="qty"><span>数量</span><button data-act="craftN" data-v="-10">-10</button><button data-act="craftN" data-v="-1">-</button><b>${max ? n : 0}</b><button data-act="craftN" data-v="1">+</button><button data-act="craftN" data-v="10">+10</button><button data-act="craftN" data-v="max">最大</button></div>
    <div class="muted" style="text-align:center;margin:6px 0 10px">消耗 ${max ? n * N : N} 个材料 · 每炉 ${timeStr(per)} · 共需 ${timeStr(per * (max ? n : 1))}</div>
    <div style="text-align:center">${busy ? '<div class="lack" style="margin-bottom:6px">炉中正在炼制，完成后才能开新炉</div>' : ''}<button class="btn gold big" data-act="craftGo" ${max && !busy ? '' : 'disabled'}>${forge ? '开始锻造' : '开始炼制'}</button></div>`;
}
function jobInfo(which) {
  const j = S().jobs && S().jobs[which]; if (!j) return null;
  if (which === 'alch') { const to = REALMS[ri(j.realm) + 1]; return { j, name: j.type === '破境' ? PILL_PJ[to] : PILL_XW[j.realm], iconT: j.type === '破境' ? '破境丹' : '修为丹', iconR: j.type === '破境' ? to : j.realm }; }
  return { j, name: G.gearDef({ realm: j.realm, type: j.type }).name, iconT: j.type, iconR: j.realm };
}
function shCraftDone() {
  const which = UI.forge ? 'forge' : 'alch', info = jobInfo(which); if (!info) { UI.sheet = null; return ''; }
  const { j, name, iconT, iconR } = info, ok = j.total - j.fail;
  return `<h3>${which === 'alch' ? '丹成' : '器成'}</h3>
    <div class="muted" style="text-align:center">${name} · 共 ${j.total} 炉，成功 ${ok} 炉${j.fail ? `，失败 ${j.fail} 炉` : ''}</div>
    <div class="grid g5" style="margin-top:10px">${Q5.slice().reverse().filter(q => j.res[q]).map(q => `<div class="slot">${icon(iconT, iconR, q)}<span class="cnt">${j.res[q]}</span><div class="nm q${q}">${Q_NAMES[q]}品</div></div>`).join('') || '<div class="emptyTip" style="grid-column:1/-1">全部失败了</div>'}</div>
    <div style="text-align:center;margin-top:14px"><button class="btn gold big" data-act="collect">收 取</button></div>`;
}

// ---------- 人物 ----------
function pChar() {
  const s = S(), a = G.attrs(), l = G.layer();
  const slot = sl => { const it = s.gear.find(g => g.id === s.equip[sl]);
    return it ? `<div class="eq q${it.q}" data-act="itemOpen" data-v="${it.id}">${icon(it.type, it.realm, it.q)}<span class="eqn q${it.q}">${G.gearDef(it).name}</span></div>`
      : `<div class="eq none" data-act="slotPick" data-v="${sl}"><div class="empty"></div><span class="eqn">${sl}</span></div>`; };
  const fmtA = v => fmt(v), P = v => pct(v);
  const rows = [['物攻', fmtA(a.pa)], ['物防', fmtA(a.pd)], ['法攻', fmtA(a.ma)], ['法防', fmtA(a.md)], ['会心', P(a.cr)], ['会心倍率', P(a.cdm)],
    ['法宝增伤', P(a.fz)], ['法宝减伤', P(a.fj)], ['神通增伤', '0%'], ['神通减伤', '0%'], ['怪物伤害加成', '0%']];
  return `<div class="chr ${s.path === '体修' ? 'ti' : 'fa'}">
    <div class="chHead"><div class="chName">${s.name}<span class="chPath">${s.path}</span></div><div class="chPow">${Art.power()}<b>${fmt(a.power)}</b></div></div>
    <div class="chSub">${l.n} · 道龄 ${G.daoYears()} 年</div>
    <div class="chBody">
      <div class="chPor"><div class="halo"></div><div class="chAva" data-act="avatar">${myAvatar()}<i class="avEdit">换</i></div>
        <div class="chSide"><button class="inkb" data-act="soon" data-v="功法"><b>功</b><b>法</b></button><button class="inkb" data-act="soon" data-v="古宝"><b>古</b><b>宝</b></button><button class="inkb" data-act="soon" data-v="神通"><b>神</b><b>通</b></button></div></div>
      <div class="chEq"><div class="eqg">${slot('武器')}${slot('防具')}${slot('饰品')}</div><div class="eqLine"></div><div class="eqg">${slot('法宝1')}${slot('法宝2')}${slot('法宝3')}</div>
        <button class="oneKey" data-act="autoEq">一键装备</button></div>
    </div>
    <div class="chBars"><div class="cbl"><span>气血</span><b>${fmt(a.hp)}</b></div><div class="cbar hp"></div>
      <div class="cbl"><span>真元</span><b>${fmt(a.mp)}</b></div><div class="cbar mp"></div></div>
    <div class="chAttr"><div class="cat">属性</div><div class="cag">${rows.map(r => `<div><span>${r[0]}：</span><b>${r[1]}</b></div>`).join('')}</div>
      <div class="muted2" style="margin-top:6px">神通、怪物伤害加成以后由神通、古宝、功法提供</div></div>
  </div>`;
}
function shSlotPick() {
  const s = S(), sl = UI.sheet.sl, want = sl.startsWith('法宝') ? g => G.slotsFor(g).length > 1 : g => G.slotsFor(g)[0] === sl;
  const list = s.gear.filter(g => want(g) && !Object.values(s.equip).includes(g.id)).sort((a, b) => G.gearScore(b) - G.gearScore(a));
  return `<h3>${sl}</h3>${list.length ? `<div class="grid">${list.map(it => `<div class="slot" data-act="itemOpen" data-v="${it.id}">${icon(it.type, it.realm, it.q)}<div class="nm q${it.q}">${G.gearDef(it).name}</div><div class="muted">${it.realm}</div></div>`).join('')}</div>`
    : '<div class="emptyTip">没有可穿戴的装备<br><span class="muted">历练取得兽材，到丹炉锻造</span></div>'}`;
}

// ---------- 行囊 ----------
const ATTR_N = { hp: '气血', mp: '真元', pa: '物攻', ma: '法攻', pd: '物防', md: '法防', cr: '会心', cdm: '会心倍率', fz: '法宝增伤', fj: '法宝减伤' };
function statLine(it) {
  const st = G.itemStats(it);
  const parts = Object.entries(st).map(([k, v]) => `${ATTR_N[k]} +${['cr', 'cdm', 'fz', 'fj'].includes(k) ? pct(v) : fmt(v)}`);
  const d = G.gearDef(it);
  if (d && d.cool) parts.push(`冷却 ${G.treasure(it).cool} 秒`);
  return parts.join('，');
}
function pBag() {
  const s = S(), cat = UI.bagCat || '丹药';
  let html = '';
  const CATS = ['丹药', '材料', '装备', '其他'];
  html += `<div class="bagTabs">${CATS.map(c => `<button class="${c === cat ? 'on' : ''}" data-act="bagCat" data-v="${c}">${c}</button>`).join('')}</div><div class="card bagCard">`;
  const cell = (t, r, q, n, nm, act) => `<div class="slot" ${act || ''}>${icon(t, r, q)}<span class="cnt">${n}</span><div class="nm q${q}">${nm}</div></div>`;
  const realms = REALMS.slice(1).reverse();
  let body = '';
  const group = (title, cells) => cells ? `<div class="grp"><div class="grpT">${title}</div><div class="grid">${cells}</div></div>` : '';
  if (cat === '丹药') for (const r of realms) {
    let c = '';
    for (let q = 4; q >= 0; q--) if (s.pills[r][q]) c += cell('修为丹', r, q, s.pills[r][q], `${Q_NAMES[q]}品${PILL_XW[r]}`, `data-act="stackOpen" data-t="修为丹" data-r="${r}" data-q="${q}"`);
    for (let q = 4; q >= 0; q--) if (s.pj[r][q]) c += cell('破境丹', r, q, s.pj[r][q], `${Q_NAMES[q]}品${PILL_PJ[r]}`, `data-act="stackOpen" data-t="破境丹" data-r="${r}" data-q="${q}"`);
    body += group(r, c);
  }
  if (cat === '材料') for (const r of realms) {
    let a = '', b = '';
    for (let q = 4; q >= 0; q--) { if (s.yaodan[r][q]) a += cell('妖丹', r, q, s.yaodan[r][q], `${Q_NAMES[q]}品妖丹`, `data-act="stackOpen" data-t="妖丹" data-r="${r}" data-q="${q}"`); if (s.shoucai[r][q]) b += cell('兽材', r, q, s.shoucai[r][q], `${Q_NAMES[q]}品兽材`, `data-act="stackOpen" data-t="兽材" data-r="${r}" data-q="${q}"`); }
    body += group(`${r}妖丹`, a) + group(`${r}兽材`, b);
  }
  if (cat === '装备') {
    const list = s.gear.filter(g => !Object.values(s.equip).includes(g.id));
    for (const r of realms) {
      const c = list.filter(g => g.realm === r).sort((a, b) => SLOT_ORDER(a) - SLOT_ORDER(b) || b.q - a.q)
        .map(it => `<div class="slot" data-act="itemOpen" data-v="${it.id}">${icon(it.type, it.realm, it.q)}<div class="nm q${it.q}">${G.gearDef(it).name}</div></div>`).join('');
      body += group(r, c);
    }
  }
  if (cat === '其他') body += group('货币与道具', cell('灵石', '练气', 2, fmt(s.stone), '灵石') + cell('引魔香', '练气', 3, s.incense, '引魔香', `data-act="stackOpen" data-t="引魔香" data-r="练气" data-q="3"`));
  const empty = { 丹药: '还没有丹药<br><span class="muted">用妖丹在丹炉炼制</span>', 材料: '还没有材料<br><span class="muted">去历练击杀妖兽</span>', 装备: '没有未穿戴的装备<br><span class="muted">历练取得兽材，到丹炉锻造</span>', 其他: '' };
  html += (body || `<div class="emptyTip">${empty[cat]}</div>`) + `</div>`;
  return html;
}
const SLOT_ORDER = it => ['扇', '剑', '物防甲', '法防甲', '玉佩', '符', '盘', '葫芦', '鼎', '链', '鼓'].indexOf(it.type);
function shStack() {
  const s = S(), { t, r, q } = UI.sheet;
  let name, n, desc, ops = '';
  if (t === '修为丹') { name = `${Q_NAMES[q]}品${PILL_XW[r]}`; n = s.pills[r][q]; desc = `服用后修为 +${fmt(pillValue(r, q))}。每天最多服用 ${CFG.PILL_DAILY} 颗修为丹，今天还能服 ${G.pillLeft()} 颗。`;
    const ok = n > 0 && G.pillLeft() > 0 && ri(r) <= ri(G.realm());
    ops = `<button class="btn gold" data-act="eatStack" ${ok ? '' : 'disabled'}>服用一颗</button>`; }
  if (t === '破境丹') { name = `${Q_NAMES[q]}品${PILL_PJ[r]}`; n = s.pj[r][q]; desc = `突破到${r}时服用，成功率 +${pct(PJ_RATE[q])}，一次最多 ${PJ_MAX} 颗。修为满后在洞府点「突破」使用。`; }
  if (t === '妖丹') { name = `${Q_NAMES[q]}品${r}妖丹`; n = s.yaodan[r][q]; desc = `${CFG.MAT_PER_CRAFT} 个同品质妖丹可在丹炉炼制 1 颗${PILL_XW[r]}${PILL_PJ[REALMS[ri(r) + 1]] ? '或' + PILL_PJ[REALMS[ri(r) + 1]] : ''}。`; ops = `<button class="btn" data-act="goFurnace" data-v="0">去炼丹</button>`; }
  if (t === '兽材') { name = `${Q_NAMES[q]}品${r}兽材`; n = s.shoucai[r][q]; desc = `${CFG.MAT_PER_CRAFT} 个同品质兽材可在丹炉锻造 1 件${r}装备或法宝。`; ops = `<button class="btn" data-act="goFurnace" data-v="1">去锻造</button>`; }
  if (t === '引魔香') { name = '引魔香'; n = s.incense; desc = '历练时选择每波 4 只会点燃一支，持续 30 分钟，燃尽后自动回到每波 3 只。'; }
  return `<h3>${name}</h3><div class="dHead">${icon(t, r, q)}<div><b class="q${q}">${name}</b><div class="muted">拥有 ${fmt(n)}</div></div></div>
    <div class="note">${desc}</div>${ops ? `<div class="row" style="justify-content:center;margin-top:12px">${ops}</div>` : ''}`;
}
function shItem() {
  const s = S(), it = s.gear.find(g => g.id === UI.sheet.id); if (!it) { UI.sheet = null; return ''; }
  const def = G.gearDef(it), on = Object.entries(s.equip).find(([, v]) => v === it.id);
  const st = G.itemStats(it);
  return `<h3>${def.name}</h3><div class="dHead">${icon(it.type, it.realm, it.q)}<div><b class="q${it.q}">${Q_NAMES[it.q]}品 ${def.name}</b><div class="muted">${it.realm} · ${it.type}${on ? ' · 穿戴中' : ''}</div></div></div>
    <div class="attrs">${Object.entries(st).map(([k, v]) => `<div><span>${ATTR_N[k]}</span><b>+${['cr', 'cdm', 'fz', 'fj'].includes(k) ? pct(v) : fmt(v)}</b></div>`).join('')}
    ${def.cool ? `<div><span>冷却</span><b>${G.treasure(it).cool} 秒</b></div>` : ''}</div>
    ${def.eff ? `<div class="note" style="margin-top:8px">${def.eff}</div>` : ''}
    <div class="row" style="justify-content:center;margin-top:12px">${on ? `<button class="btn" data-act="uneq" data-v="${on[0]}">卸下</button>` : `<button class="btn" data-act="eq" data-v="${it.id}">穿戴</button><button class="btn ghost" data-act="drop" data-v="${it.id}">丢弃</button>`}</div>`;
}

// ---------- 坊市 ----------
function pShop() {
  const s = S(), realms = REALMS.slice(1, Math.max(2, ri(G.realm()) + 1)).filter(r => r !== '返虚');
  let html = `<div class="note" style="margin-top:14px">丹方、图纸买一次，就能炼这种丹、锻造这件装备的全部品质。返虚起不能用灵石购买。</div>`;
  for (const r of realms.slice().reverse()) {
    const rows = [];
    [['修为', PILL_XW[r], '修为丹', r], ['破境', PILL_PJ[REALMS[ri(r) + 1]], '破境丹', REALMS[ri(r) + 1]]].forEach(([t, nm, it, ir]) => { if (nm) rows.push({ kind: 'pill', type: t, name: nm + '丹方', ic: icon(it, ir, 2) }); });
    for (const t of forgeTypes()) {
      const def = DATA.gear.find(g => g.realm === r && g.type === t && (g.path === s.path || g.path === '通用'));
      if (def) rows.push({ kind: 'gear', type: t, name: def.name + '图纸', ic: icon(t, r, 2) });
    }
    html += `<div class="card"><h3>${r}</h3>${rows.map(x => {
      const got = s.unlocked[G.recipeKey(x.kind, r, x.type)], price = G.recipePrice(x.kind, r, x.type);
      return `<div class="item">${x.ic}<div class="tx"><b>${x.name}</b><div class="muted">${x.kind === 'pill' ? '丹方' : '图纸 · ' + x.type}</div></div>
        <div class="ops">${got ? '<span class="got">已拥有</span>' : `${stoneTx(price)}<button class="btn sm" data-act="buy" data-k="${x.kind}" data-r="${r}" data-t="${x.type}" ${s.stone < price ? 'disabled' : ''}>购买</button>`}</div></div>`;
    }).join('')}</div>`;
  }
  return html;
}

// ---------- 存档 ----------
function pSave() {
  const s = S();
  return `<div class="card"><h3>存档</h3>
    <div class="note">存档每 10 秒自动保存在这台设备的浏览器里，同时写入两处，每 5 分钟另存一份备份，共保留 5 份。读档时会自动选最新的完好存档。<br>
    换设备、清浏览器数据之前，请先导出存档。正式版会把存档保存在服务器上。</div>
    <div class="muted" style="margin-top:10px">上次保存：<span id="lastSave">${UI.lastSave ? new Date(UI.lastSave).toLocaleTimeString() : '尚未保存'}</span></div>
    <div class="row" style="margin-top:8px"><button class="btn sm" data-act="saveNow">立即保存</button><button class="btn sm" data-act="dl">下载存档文件</button><button class="btn sm" data-act="exp">生成存档码</button></div>
    <textarea id="code" placeholder="存档码会显示在这里；也可以把存档码粘贴到这里导入" style="margin-top:10px"></textarea>
    <div class="row" style="margin-top:6px"><button class="btn sm" data-act="imp">用存档码导入</button>
      <label class="btn sm ghost">导入存档文件<input type="file" id="file" accept=".json" style="display:none"></label></div></div>
  <div class="card"><h3>测试工具</h3>
    <div class="muted">试玩用：加速会让修炼、历练、道龄、开服天数一起变快。正式版不会有这个。</div>
    <div class="row" style="margin-top:8px">${[1, 10, 60, 600].map(v => `<button class="btn sm ${s.speed === v ? 'gold' : 'ghost'}" data-act="speed" data-v="${v}">×${v}</button>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn sm ghost" data-act="reset" style="color:var(--bad);border-color:var(--bad)">删除存档重新开始</button>
      <span class="muted">删除前会自动下载一份存档文件。</span></div></div>`;
}

// ---------- 渲染 ----------
const PAGES = { 人物: pChar, 洞府: pDongfu, 历练: pBattle, 丹炉: pFurnace, 行囊: pBag, 坊市: pShop, 存档: pSave };
const SHEETS = { slotPick: shSlotPick, avatar: () => `<h3>头像</h3><div style="width:120px;margin:6px auto 14px" class="ava big">${myAvatar()}</div><div class="row" style="justify-content:center"><button class="btn gold" data-act="avUp">上传新头像</button><button class="btn ghost" data-act="avDel">恢复默认</button></div><div class="muted" style="text-align:center;margin-top:8px">图片会裁成正方形，保存在存档里</div>`, stack: shStack, recipes: shRecipes, furnInfo: shFurnInfo, furnUp: shFurnUp, craftDone: shCraftDone, maps: shMaps, pill: shPill, attr: shAttr, log: shLog, break: shBreak, craft: shCraft, item: shItem };
function render() {
  if (!S()) return;
  document.body.classList.toggle('ti', S().path === '体修');
  document.body.classList.toggle('home', UI.tab === '洞府' || UI.tab === '丹炉' || UI.tab === '人物');
  document.body.classList.toggle('char', UI.tab === '人物');
  renderTop(); renderTabs();
  $('panel').innerHTML = PAGES[UI.tab]();
  if (UI.tab === '存档') $('file').onchange = onFile;
  placeAura();
  renderSheet();
  live(true);
}
function renderSheet() {
  if (!UI.sheet) { if ($('modal').dataset.sheet) { $('modal').classList.add('hidden'); delete $('modal').dataset.sheet; } return; }
  const html = SHEETS[UI.sheet.kind]();
  if (!UI.sheet) return renderSheet();
  $('modalCard').innerHTML = `<button class="x" data-act="closeModal">×</button>${html}`;
  $('modal').dataset.sheet = 1; $('modal').classList.add('bottom'); $('modal').classList.remove('hidden');
}
function live(first) {
  const s = S(); if (!s) return;
  liveTop();
  if (UI.tab === '洞府' && $('scene')) {
    if (!first && UI.prev.layer === s.layer && s.exp > UI.prev.exp && s.tickAcc < UI.prev.tick) floatText('+' + fmt(s.exp - UI.prev.exp) + ' 修为');
    liveDongfu();
  }
  if (UI.tab === '历练') liveBattle();
  if (UI.tab === '丹炉') liveFurnace();
  if (UI.tab === '人物' && !UI.sheet) { const k = s.layer + ':' + G.attrs().power + ':' + G.daoYears(); if (k !== UI.prev.chKey) { UI.prev.chKey = k; if (!first) $('panel').innerHTML = pChar(); } }
  if (UI.sheet && (UI.sheet.kind === 'log' || UI.sheet.kind === 'break') && !first) renderSheet();
  UI.prev.layer = s.layer; UI.prev.exp = s.exp; UI.prev.tick = s.tickAcc;
}

function save() { if (S() && Save.write(S())) { UI.lastSave = Date.now(); const e = $('lastSave'); if (e) e.textContent = new Date(UI.lastSave).toLocaleTimeString(); } }
function onFile(e) {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { const u = Save.importFileText(t); if (!u) return alertBox('存档文件损坏或格式不对'); loadState(u.state, '已从文件导入存档'); });
}
function alertBox(msg, title) {
  UI.sheet = null; delete $('modal').dataset.sheet; $('modal').classList.remove('bottom');
  $('modalCard').innerHTML = `${title ? `<h3>${title}</h3>` : ''}<p style="text-align:center">${msg}</p><div style="text-align:center"><button class="btn" data-act="closeModal">好</button></div>`;
  $('modal').classList.remove('hidden');
}
function loadState(st, msg, keepTime) {
  G.s = Object.assign(newState(st.name, st.path), st);
  if (!keepTime) G.s.lastReal = Date.now(); // 导入的旧存档不补发离线收益
  save(); if (msg) G.log(msg, 'good'); render();
}

document.addEventListener('click', e => {
  if (e.target.id === 'modal' && UI.sheet) { UI.sheet = null; renderSheet(); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const s = S(), d = el.dataset, act = d.act;
  switch (act) {
    case 'tab': UI.tab = d.v; UI.sheet = null; window.scrollTo(0, 0); render(); return;
    case 'closeModal': UI.sheet = null; delete $('modal').dataset.sheet; $('modal').classList.add('hidden'); return;
    case 'path': {
      const name = ($('nm').value || '').trim() || '无名散修';
      G.s = newState(name, d.v); G.log(`${name}踏上${d.v}之路`, 'gold');
      $('modal').classList.add('hidden'); save(); render(); return;
    }
  }
  if (!s) return;
  let full = true;
  switch (act) {
    case 'avatar': if (s.avatar) { UI.sheet = { kind: 'avatar' }; renderSheet(); } else $('avFile').click(); return;
    case 'autoEq': G.autoEquip(); break;
    case 'slotPick': UI.sheet = { kind: 'slotPick', sl: d.v }; renderSheet(); return;
    case 'soon': alertBox(`${d.v}系统以后开放`); return;
    case 'avUp': $('avFile').click(); return;
    case 'avDel': s.avatar = null; UI.sheet = null; save(); render(); return;
    case 'sheet': UI.sheet = { kind: d.v }; if (d.v === 'break') UI.pjSel = []; renderSheet(); return;
    case 'seg': UI.forge = d.v === '1'; break;
    case 'craftOpen': UI.sheet = { kind: 'craft', c: craftables(UI.forge)[+d.v] }; renderSheet(); return;
    case 'craftQ': UI.sheet.q = +d.v; UI.sheet.n = null; renderSheet(); return;
    case 'craftGo': {
      const c = UI.sheet.c, which = c.kind === 'pill' ? 'alch' : 'forge';
      if (G.startCraft(which, c.realm, c.type, UI.sheet.q, UI.sheet.n || 1)) UI.sheet = null;
      break;
    }
    case 'craftN': { const c = UI.sheet.c, mats = (c.kind === 'gear' ? s.shoucai : s.yaodan)[c.realm], max = Math.floor(mats[UI.sheet.q] / CFG.MAT_PER_CRAFT);
      UI.sheet.n = d.v === 'max' ? max : Math.max(1, Math.min(max, (UI.sheet.n || 1) + +d.v)); renderSheet(); return; }
    case 'stopCraft': G.stopCraft(UI.forge ? 'forge' : 'alch'); break;
    case 'collect': G.collectCraft(UI.forge ? 'forge' : 'alch'); UI.sheet = null; break;
    case 'bagCat': UI.bagCat = d.v; break;
    case 'stackOpen': UI.sheet = { kind: 'stack', t: d.t, r: d.r, q: +d.q }; renderSheet(); return;
    case 'eatStack': G.eatPill(UI.sheet.r, UI.sheet.q); break;
    case 'goFurnace': UI.forge = d.v === '1'; UI.tab = '丹炉'; UI.sheet = { kind: 'recipes' }; render(); return;
    case 'itemOpen': UI.sheet = { kind: 'item', id: +d.v }; renderSheet(); return;
    case 'pjAdd': { const to = G.canBreak().to; const used = UI.pjSel.filter(x => x === +d.v).length; if (UI.pjSel.length < PJ_MAX && s.pj[to] && s.pj[to][+d.v] > used) UI.pjSel.push(+d.v); break; }
    case 'pjClear': UI.pjSel = []; break;
    case 'break': {
      const ok = G.doBreak(UI.pjSel); UI.pjSel = []; UI.sheet = null; save(); render();
      alertBox(ok ? `晋升 <b>${G.layer().n}</b>` : s.log[0].msg, ok ? '突破成功' : '突破失败'); return;
    }
    case 'eat': G.eatPill(d.r, +d.q); if (UI.tab === '洞府') { full = false; floatText(s.log[0].msg.replace(/.*修为/, '修为')); } break;
    case 'fight': G.startBattle(+d.v); UI.sheet = null; window.scrollTo(0, 0); break;
    case 'stop': G.stopBattle(); break;
    case 'mode': G.setMode(+d.v); break;
    case 'modeNext': { const b = s.battle; if (!b) return; let n = b.mode % 4 + 1; if (n === 4 && s.incense <= 0 && s.vsec >= s.incenseUntil) n = 1; G.setMode(n); break; }
    case 'upf': G.upgradeFurnace(d.v); break;
    case 'buy': G.buyRecipe(d.k, d.r, d.t); break;
    case 'eq': G.equipItem(+d.v); UI.sheet = null; break;
    case 'uneq': G.unequip(d.v); UI.sheet = null; break;
    case 'drop': G.discard(+d.v); UI.sheet = null; break;
    case 'saveNow': save(); return;
    case 'dl': Save.download(s); return;
    case 'exp': { const c = Save.exportCode(s); $('code').value = c; try { navigator.clipboard.writeText(c); } catch (e) {} return; }
    case 'imp': { const u = Save.importCode($('code').value); if (!u) return alertBox('存档码无效或已损坏'); loadState(u.state, '已用存档码导入存档'); return; }
    case 'speed': s.speed = +d.v; s.lastReal = Date.now(); break;
    case 'reset':
      UI.sheet = null; delete $('modal').dataset.sheet; $('modal').classList.remove('bottom');
      $('modalCard').innerHTML = `<h3>删除存档</h3><p>确定删除存档重新开始吗？会先自动下载一份存档文件。</p><div class="row" style="justify-content:center"><button class="btn" data-act="resetYes" style="background:var(--bad)">删除并重新开始</button><button class="btn ghost" data-act="closeModal">取消</button></div>`;
      $('modal').classList.remove('hidden'); return;
    case 'resetYes':
      Save.download(s); Save.wipe(); G.s = null; setTimeout(() => location.reload(), 800); return;
  }
  save();
  if (full) render(); else { renderSheet(); live(); }
});

function showNewGame() {
  $('modal').classList.remove('bottom');
  $('modalCard').innerHTML = `<h3>一念修仙</h3><p>道号：<input type="text" id="nm" maxlength="8" placeholder="无名散修"></p>
    <p class="muted">选择修炼方向（选定后不能更改）</p>
    <div class="pick"><div class="fa" data-act="path" data-v="法修"><div class="pa"><div class="avTx fa">法</div></div><b>法修</b><div>扇为兵<br>符、盘、葫芦为宝</div></div>
    <div class="ti" data-act="path" data-v="体修"><div class="pa"><div class="avTx ti">体</div></div><b>体修</b><div>剑为兵<br>鼎、链、鼓为宝</div></div></div>`;
  $('modal').classList.remove('hidden');
}

function loop() {
  if (!S()) return;
  const r = G.catchUp();
  if (r && r.offline) {
    const s = S();
    alertBox(`离开 ${timeStr(r.offline)}${r.wasted > 0 ? `（超出 28 小时的部分不计）` : ''}<br>修为 +${fmt(G.totalExp() - r.before.exp)}　灵石 +${fmt(s.stone - r.before.stone)}<br>击杀 ${fmt(s.stats.kills - r.before.kills)}${s.layer !== r.before.layer ? `<br>境界提升到 ${G.layer().n}` : ''}`, '闭关结算');
    G.log(`闭关结算 ${timeStr(r.offline)}`, 'gold');
    render(); return;
  }
  live();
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
