// 一念修仙：界面插画（头像、导航图标、炉子、怪物、地图背景），全部为矢量绘制
const Art = (() => {
  const P = Icons.PAL;
  let n = 0;
  const id = () => 'a' + (n++);

  function avatar(path, realmIdx) {
    const k = id(), c = path === '体修' ? ['#e0705e', '#5e1a12'] : ['#79a6e8', '#1f3f6e'];
    return `<svg viewBox="0 0 64 64"><defs>
<radialGradient id="b${k}" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></radialGradient>
<linearGradient id="r${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c8"/><stop offset=".5" stop-color="#c49a4e"/><stop offset="1" stop-color="#6b4a16"/></linearGradient></defs>
<circle cx="32" cy="32" r="29" fill="url(#b${k})"/>
<path d="M32 15 C26 15 23 20 24 25 C24.5 29 27 32 32 32 C37 32 39.5 29 40 25 C41 20 38 15 32 15 Z" fill="#f3e3c8"/>
<path d="M24 22 C25 14 39 14 40 22 C37 18 27 18 24 22 Z M31 11 h2 v6 h-2 z" fill="#1d1711"/>
<circle cx="32" cy="11" r="3" fill="#1d1711"/>
<path d="M14 56 C16 42 24 36 32 36 C40 36 48 42 50 56 Z" fill="#f4ecd8"/>
<path d="M32 36 L27 56 M32 36 L37 56" stroke="${c[1]}" stroke-width="2"/>
<path d="M18 50 Q32 44 46 50" stroke="#c49a4e" stroke-width="1.2" fill="none"/>
<circle cx="32" cy="32" r="29" fill="none" stroke="url(#r${k})" stroke-width="3.5"/>
<circle cx="32" cy="32" r="31" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="1"/>
</svg>`;
  }
  const stone = () => Icons.bare('灵石', '练气', 2);
  function power() {
    const k = id();
    return `<svg viewBox="0 0 64 64"><defs><linearGradient id="f${k}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c1271a"/><stop offset=".6" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ffe39a"/></linearGradient></defs>
<path d="M32 4 C40 16 50 22 48 38 C47 50 40 58 32 58 C24 58 16 51 16 40 C16 30 22 26 24 18 C28 24 28 28 30 30 C32 22 30 12 32 4 Z" fill="url(#f${k})" stroke="#5a1a0c" stroke-width="2"/>
<path d="M32 30 C36 36 40 40 38 47 C37 52 34 54 32 54 C28 54 25 50 26 45 C27 40 31 38 32 30 Z" fill="#fff3c4"/></svg>`;
  }

  // 底部导航图标
  const NAV = {
    人物: `<circle cx="32" cy="20" r="10" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M12 56 Q14 36 32 34 Q50 36 52 56 Z" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/><path d="M32 34 L28 56 M32 34 L36 56" stroke="currentColor" stroke-width="2.4"/><path d="M26 8 L32 4 L38 8" stroke="currentColor" stroke-width="2.4" fill="none"/>`,
    洞府: `<path d="M8 30 L32 12 L56 30" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/><path d="M4 31 Q32 22 60 31" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14 30 V52 H50 V30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M26 52 V38 Q32 33 38 38 V52" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="22" r="2.5" fill="currentColor"/>`,
    历练: `<path d="M12 52 L44 14 L50 12 L48 18 L16 56 Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M10 46 L22 58 M14 50 L8 56" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M52 52 L20 14 L14 12 L16 18 L48 56 Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M54 46 L42 58 M50 50 L56 56" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>`,
    丹炉: `<path d="M18 14 Q16 8 22 9 M46 14 Q48 8 42 9" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 18 H52 L49 24 H15 Z" fill="currentColor"/><path d="M15 26 H49 Q48 46 32 48 Q16 46 15 26 Z" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M21 46 L17 57 M32 49 V58 M43 46 L47 57" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M26 36 Q32 28 38 36 Q32 42 26 36 Z" fill="currentColor"/>`,
    行囊: `<path d="M18 22 Q32 14 46 22 L52 50 Q32 60 12 50 Z" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/><path d="M22 22 Q22 10 32 10 Q42 10 42 22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 34 Q32 40 48 34" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="32" cy="38" r="3.5" fill="currentColor"/>`,
    坊市: `<path d="M8 24 L32 10 L56 24 Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M12 24 V54 H52 V24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 32 H52" stroke="currentColor" stroke-width="2.5"/><path d="M22 54 V40 H42 V54" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="45" r="0" /><path d="M32 13 V22" stroke="currentColor" stroke-width="2.5"/>`,
    存档: `<path d="M16 8 H42 L50 16 V56 H16 Z" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/><path d="M42 8 V16 H50" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M23 26 H43 M23 34 H43 M23 42 H36" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`,
  };
  const nav = t => `<svg viewBox="0 0 64 64">${NAV[t]}</svg>`;

  // 洞府侧边印章按钮
  function seal(text, color) {
    const k = id();
    return `<svg viewBox="0 0 64 64"><defs><radialGradient id="s${k}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${color[0]}"/><stop offset="1" stop-color="${color[1]}"/></radialGradient></defs>
<circle cx="32" cy="32" r="28" fill="url(#s${k})" stroke="#f0d79a" stroke-width="2.5"/><circle cx="32" cy="32" r="23" fill="none" stroke="#f0d79a" stroke-width="1" stroke-dasharray="2 3"/>
<text x="32" y="41" text-anchor="middle" font-family="Ma Shan Zheng, STKaiti, KaiTi, serif" font-size="26" fill="#fff6dc">${text}</text></svg>`;
  }

  // 修炼光环
  function aura(p) {
    return `<svg viewBox="0 0 200 200"><defs>
<radialGradient id="auraG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="var(--path2)" stop-opacity=".55"/><stop offset=".6" stop-color="var(--path)" stop-opacity=".18"/><stop offset="1" stop-color="var(--path)" stop-opacity="0"/></radialGradient></defs>
<circle class="core" cx="100" cy="100" r="96" fill="url(#auraG)"/>
<g class="spin"><circle cx="100" cy="100" r="78" fill="none" stroke="#f0d79a" stroke-width="1" stroke-dasharray="2 6" opacity=".8"/>
${Array.from({ length: 8 }, (_, i) => { const a = i * 45 * Math.PI / 180; return `<circle cx="${100 + 78 * Math.cos(a)}" cy="${100 + 78 * Math.sin(a)}" r="2.6" fill="#f0d79a"/>`; }).join('')}</g>
<g class="spin2"><path d="M100 36 A64 64 0 0 1 164 100" fill="none" stroke="var(--path2)" stroke-width="1.4" opacity=".7"/><path d="M100 164 A64 64 0 0 1 36 100" fill="none" stroke="var(--path2)" stroke-width="1.4" opacity=".7"/></g>
<circle cx="100" cy="100" r="88" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="6"/>
<circle id="xpRing" cx="100" cy="100" r="88" fill="none" stroke="url(#ringG)" stroke-width="6" stroke-linecap="round" transform="rotate(-90 100 100)" stroke-dasharray="${2 * Math.PI * 88}" stroke-dashoffset="${2 * Math.PI * 88 * (1 - p)}" style="transition:stroke-dashoffset .5s"/>
<defs><linearGradient id="ringG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c8"/><stop offset="1" stop-color="var(--path2)"/></linearGradient></defs>
</svg>`;
  }

  // 炼丹炉 / 锻造炉
  function furnace(which, lv) {
    const k = id(), glow = which === 'alch' ? ['#ffd36b', '#ff6a2a'] : ['#9fe7ff', '#3a8cff'];
    const body = which === 'alch'
      ? `<path d="M22 30 Q18 22 26 22 M78 30 Q82 22 74 22" stroke="#8a6a2a" stroke-width="5" fill="none"/>
<path d="M16 32 H84 L80 40 H20 Z" fill="url(#m${k})" stroke="#3a2812" stroke-width="1.5"/>
<path d="M20 40 H80 Q79 70 50 74 Q21 70 20 40 Z" fill="url(#m${k})" stroke="#3a2812" stroke-width="1.5"/>
<path d="M26 50 H74" stroke="#f0d79a" stroke-width="1.5" opacity=".7"/>
<circle cx="50" cy="56" r="8" fill="url(#g${k})"/>
<path d="M30 70 L25 88 M50 74 V90 M70 70 L75 88" stroke="#3a2812" stroke-width="6" stroke-linecap="round"/>
<path d="M44 30 Q40 18 48 10 Q46 20 52 24 Q56 16 54 8 Q62 18 56 30 Z" fill="${glow[1]}" opacity=".8"/>`
      : `<path d="M14 52 H86 V60 H14 Z" fill="url(#m${k})" stroke="#2a2a2a" stroke-width="1.5"/>
<path d="M24 60 H76 L70 78 H30 Z" fill="url(#m${k})" stroke="#2a2a2a" stroke-width="1.5"/>
<path d="M36 78 L32 90 H68 L64 78" fill="url(#m${k})" stroke="#2a2a2a" stroke-width="1.5"/>
<path d="M14 52 Q6 50 8 44 H20" fill="url(#m${k})" stroke="#2a2a2a" stroke-width="1.5"/>
<rect x="34" y="44" width="30" height="8" rx="2" fill="url(#g${k})"/>
<path d="M58 14 L74 30 L70 34 L54 18 Z" fill="#9a9a9a" stroke="#2a2a2a"/><path d="M64 28 L42 46" stroke="#6b4a2a" stroke-width="5" stroke-linecap="round"/>
<path d="M30 40 l-6 -6 M40 38 l0 -9 M50 40 l6 -7" stroke="${glow[0]}" stroke-width="2.5" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 100 100"><defs>
<linearGradient id="m${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${which === 'alch' ? '#d9b46a' : '#8c96a8'}"/><stop offset="1" stop-color="${which === 'alch' ? '#5a3f1f' : '#2c3340'}"/></linearGradient>
<radialGradient id="g${k}" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${glow[0]}"/><stop offset="1" stop-color="${glow[1]}"/></radialGradient></defs>
<ellipse cx="50" cy="92" rx="34" ry="5" fill="#000" opacity=".3"/>${body}
<text x="50" y="99" text-anchor="middle" font-size="0">${lv}</text></svg>`;
  }

  // 怪物立绘（按类型和境界配色，按编号变化外形）
  function monster(m, realm) {
    const k = id(), p = P[realm] || P['练气'], v = m.id % 3;
    const boss = m.type === '首领', elite = m.type === '精英';
    const ears = [
      `<path d="M22 30 L14 8 L34 22 Z M78 30 L86 8 L66 22 Z" fill="url(#b${k})"/>`,
      `<path d="M24 26 Q12 14 18 4 Q28 16 34 20 Z M76 26 Q88 14 82 4 Q72 16 66 20 Z" fill="url(#b${k})"/>`,
      `<path d="M20 34 Q6 30 8 16 Q20 24 30 26 Z M80 34 Q94 30 92 16 Q80 24 70 26 Z" fill="url(#b${k})"/>`][v];
    const horns = elite || boss ? `<path d="M36 18 Q30 2 40 -2 Q38 10 44 16 Z M64 18 Q70 2 60 -2 Q62 10 56 16 Z" fill="#f3e6c8" stroke="#5a4a2a" stroke-width="1"/>` : '';
    const crown = boss ? `<path d="M30 14 L36 2 L42 12 L50 -2 L58 12 L64 2 L70 14 Z" fill="#f0c45a" stroke="#6b4a10" stroke-width="1.2"/>` : '';
    return `<svg viewBox="-4 -6 108 112"><defs>
<radialGradient id="b${k}" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="${p[1]}"/><stop offset=".55" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[2]}"/></radialGradient>
<radialGradient id="h${k}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${boss ? '#ffcf5a' : elite ? '#c88cff' : p[1]}" stop-opacity=".7"/><stop offset="1" stop-color="${p[0]}" stop-opacity="0"/></radialGradient></defs>
<circle cx="50" cy="52" r="50" fill="url(#h${k})"/>
${ears}${horns}
<path d="M50 18 C72 18 82 34 80 54 C78 76 64 90 50 92 C36 90 22 76 20 54 C18 34 28 18 50 18 Z" fill="url(#b${k})" stroke="${p[2]}" stroke-width="2"/>
<path d="M30 46 Q38 40 44 48 Q38 52 30 46 Z M70 46 Q62 40 56 48 Q62 52 70 46 Z" fill="${boss ? '#ffd76a' : elite ? '#e6b3ff' : '#fff2b0'}"/>
<path d="M37 46 v4 M63 46 v4" stroke="#1a0a06" stroke-width="2.5" stroke-linecap="round"/>
<path d="M50 56 L46 64 H54 Z" fill="${p[2]}"/>
<path d="M38 72 Q50 80 62 72" stroke="${p[2]}" stroke-width="2.5" fill="none"/>
<path d="M41 73 L43 79 L45 74 M59 73 L57 79 L55 74" fill="#fff" stroke="${p[2]}" stroke-width=".8"/>
<path d="M30 30 Q40 24 50 24" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/>
${crown}</svg>`;
  }

  // 地图背景：按境界配色的层叠山水
  const SKY = { 练气: ['#9fc6a4', '#2a3d2c'], 筑基: ['#b9dcea', '#1d3a4a'], 结丹: ['#f0a07a', '#3a160f'], 元婴: ['#7fa8cc', '#0f1d2e'], 化神: ['#b79ae6', '#1e1036'], 返虚: ['#c8c6dc', '#1c1c2a'] };
  function landscape(realm, seed) {
    const k = id(), p = P[realm] || P['练气'], s = SKY[realm] || SKY['练气'];
    const ridge = (y, amp, off) => { let d = `M0 ${y}`; for (let x = 0; x <= 400; x += 20) d += ` L${x} ${(y - amp * Math.abs(Math.sin((x + off) / 47)) - amp * .5 * Math.abs(Math.sin((x + off * 2) / 19))).toFixed(1)}`; return d + ' L400 400 L0 400 Z'; };
    return `<svg class="bgsv" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><defs>
<linearGradient id="k${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient></defs>
<rect width="400" height="400" fill="url(#k${k})"/>
<circle cx="${300 - seed % 200}" cy="70" r="34" fill="#fff6dc" opacity=".55"/>
<path d="${ridge(180, 60, seed)}" fill="${p[1]}" opacity=".35"/>
<path d="${ridge(240, 50, seed * 3)}" fill="${p[0]}" opacity=".55"/>
<path d="${ridge(300, 40, seed * 7)}" fill="${p[2]}" opacity=".85"/>
<rect y="300" width="400" height="100" fill="url(#k${k})" opacity=".25"/>
<rect width="400" height="400" fill="#000" opacity=".25"/></svg>`;
  }
  function mapThumb(map) {
    return landscape(map.realm, map.id * 13).replace('class="bgsv"', 'style="width:100%;height:100%"');
  }

  // ---------- 历练：妖兽全身像（侧身朝左）与主角 ----------
  function kindOf(n) {
    if (/鱼|鳐|鲸/.test(n)) return 'fish';
    if (/蛇|蟒|蛟|鳗|蚯|蛭|龙|竹叶青/.test(n)) return 'snake';
    if (/蟾|蛙/.test(n)) return 'toad';
    if (/蛛|蝎|蜈|蛾|萤|蟹/.test(n)) return 'bug';
    if (/雕|鹫|鸦|鹤|雀|鹰|隼|蝠|羽/.test(n)) return 'bird';
    if (/鱼|鳐|鲸/.test(n)) return 'fish';
    if (/人|兵|将|统领|魂|卒|尸|鬼|傀|巨人|行者|魔|老祖|灵|妖$|竹妖|海妖|猿|魈|山君|妖王/.test(n)) return 'man';
    return 'beast';
  }
  function creature(m, realm) {
    const k = id(), p = P[realm] || P['练气'], n = m.name, kind = kindOf(n);
    const boss = m.type === '首领', elite = m.type === '精英';
    const eye = boss ? '#ffd23a' : elite ? '#e6a8ff' : '#fff27a';
    const G = `url(#b${k})`, D = p[2], A = p[1];
    const E = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r + 2.5}" fill="${eye}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${eye}"/><circle cx="${x - .6}" cy="${y}" r="${r * .45}" fill="#1a0806"/>`;
    const S = `stroke="${D}" stroke-width="1.6" stroke-linejoin="round"`;
    let body = '';
    if (kind === 'beast') {
      const horn = /角|犀|麒/.test(n) ? `<path d="M10 40 Q2 26 8 18 Q10 30 16 36 Z" fill="#f3e6c8" ${S}/>` : '';
      const big = /熊|犀|兽|鳌|龟|象/.test(n);
      body = `<path d="M80 52 Q98 44 95 24 Q90 40 76 46" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round"/>
<path d="M36 62 L33 86 H41 L44 64 M48 64 L47 86 H55 L56 64 M66 64 L66 86 H74 L74 62 M76 60 L80 85 H88 L84 56" fill="${D}" ${S}/>
<path d="M26 50 Q30 ${big ? 26 : 32} 56 ${big ? 28 : 33} Q82 ${big ? 30 : 34} 86 52 Q86 66 72 68 L36 68 Q24 64 26 50 Z" fill="${G}" ${S}/>
<path d="M40 40 Q48 46 44 56 M54 38 Q62 46 58 58 M68 40 Q74 48 72 58" stroke="${A}" stroke-width="2.4" fill="none" opacity=".6"/>
<path d="M30 54 Q34 62 46 64" stroke="#fff" stroke-width="2" opacity=".18" fill="none"/>
<path d="M12 46 Q8 30 22 26 Q36 24 40 38 Q42 50 32 54 L14 58 Q2 58 3 51 Q5 47 12 46 Z" fill="${G}" ${S}/>
<path d="M18 28 L14 12 L28 25 Z M28 26 L32 10 L38 28 Z" fill="${G}" ${S}/>${horn}
${E(19, 39)}<path d="M4 52 L16 53 M8 53 L9 58 M13 53 L13 58" stroke="#fff" stroke-width="1.6"/>`;
    } else if (kind === 'snake') {
      const dragon = /蛟|龙/.test(n);
      body = `<path d="M24 34 Q40 56 64 46 Q92 34 88 62 Q84 84 56 80 Q36 78 40 88" fill="none" stroke="${D}" stroke-width="15" stroke-linecap="round"/>
<path d="M24 34 Q40 56 64 46 Q92 34 88 62 Q84 84 56 80 Q36 78 40 88" fill="none" stroke="${G}" stroke-width="12" stroke-linecap="round"/>
<path d="M28 40 Q42 58 64 50 Q86 42 84 62" fill="none" stroke="${A}" stroke-width="3" stroke-dasharray="3 4" opacity=".8"/>
${dragon ? `<path d="M60 44 L64 32 L68 44 M76 42 L82 30 L84 46 M86 56 L96 50 L90 62" fill="${A}" ${S}/>` : ''}
<path d="M10 30 Q8 18 22 16 Q36 16 36 28 Q36 38 26 40 L12 40 Q4 38 6 34 Q6 31 10 30 Z" fill="${G}" ${S}/>
${dragon ? `<path d="M24 18 Q22 6 30 2 Q28 12 32 18 M30 20 Q34 8 42 8 Q36 14 36 22" fill="none" stroke="#f3e6c8" stroke-width="2.6" stroke-linecap="round"/><path d="M8 36 Q-2 40 0 50 M12 38 Q6 46 10 54" stroke="${A}" stroke-width="1.4" fill="none"/>` : ''}
${E(18, 27)}<path d="M6 36 L-2 38 L2 36 L-2 34 Z" fill="#e0304a"/>`;
    } else if (kind === 'toad') {
      body = `<path d="M70 70 Q90 66 92 84 H72 Z M30 74 Q18 76 16 86 H34 Z" fill="${D}" ${S}/>
<path d="M14 62 Q14 34 46 32 Q84 30 88 60 Q90 82 54 84 Q16 86 14 62 Z" fill="${G}" ${S}/>
<circle cx="56" cy="50" r="4" fill="${A}" opacity=".6"/><circle cx="70" cy="58" r="3" fill="${A}" opacity=".6"/><circle cx="62" cy="68" r="3.5" fill="${A}" opacity=".6"/>
<circle cx="26" cy="34" r="9" fill="${G}" ${S}/><circle cx="42" cy="30" r="9" fill="${G}" ${S}/>${E(26, 33, 3.2)}${E(42, 29, 3.2)}
<path d="M14 58 Q30 66 48 58" stroke="${D}" stroke-width="2.2" fill="none"/><path d="M18 66 Q34 72 52 64" stroke="#fff" stroke-width="1.6" opacity=".2" fill="none"/>`;
    } else if (kind === 'bug') {
      const crab = /蟹/.test(n), scorp = /蝎/.test(n), moth = /蛾|萤/.test(n);
      if (moth) body = `<path d="M46 50 Q20 14 6 26 Q2 44 40 56 Z M54 50 Q80 14 94 26 Q98 44 60 56 Z" fill="${G}" ${S} opacity=".9"/>
<path d="M44 56 Q24 70 18 86 Q34 84 46 62 Z M56 56 Q76 70 82 86 Q66 84 54 62 Z" fill="${G}" ${S} opacity=".8"/>
<circle cx="24" cy="32" r="6" fill="${A}"/><circle cx="76" cy="32" r="6" fill="${A}"/>
<ellipse cx="50" cy="58" rx="7" ry="20" fill="${D}"/><path d="M47 40 Q40 26 34 24 M53 40 Q60 26 66 24" stroke="${D}" stroke-width="1.6" fill="none"/>${E(46, 42, 2)}${E(54, 42, 2)}
${/萤/.test(n) ? `<circle cx="50" cy="74" r="9" fill="#fff6a0" opacity=".8"/>` : ''}`;
      else body = `${[0, 1, 2, 3].map(i => `<path d="M${40 + i * 9} 60 Q${32 + i * 12} ${46 - (i % 2) * 4} ${22 + i * 16} 50 L${18 + i * 17} 80" fill="none" stroke="${D}" stroke-width="3.5" stroke-linecap="round"/>`).join('')}
${scorp ? `<path d="M74 56 Q98 50 94 26 Q90 12 78 16" fill="none" stroke="${D}" stroke-width="9" stroke-linecap="round"/><path d="M74 56 Q98 50 94 26 Q90 12 78 16" fill="none" stroke="${G}" stroke-width="6" stroke-linecap="round"/><path d="M78 16 L68 18 L76 24 Z" fill="#f3e6c8" ${S}/>` : ''}
<ellipse cx="${scorp || crab ? 54 : 64}" cy="58" rx="${crab ? 30 : 24}" ry="${crab ? 17 : 18}" fill="${G}" ${S}/>
${scorp || crab ? `<path d="M30 54 Q16 50 10 40 M30 62 Q14 66 8 74" stroke="${D}" stroke-width="5" fill="none"/><path d="M4 34 Q10 26 18 36 Q12 42 4 40 Z M2 72 Q10 64 16 74 Q10 80 2 78 Z" fill="${G}" ${S}/>` : `<path d="M60 46 Q66 58 62 70 M72 46 Q76 58 72 70" stroke="${A}" stroke-width="2.4" fill="none" opacity=".7"/>`}
<ellipse cx="${scorp || crab ? 32 : 36}" cy="56" rx="12" ry="10" fill="${G}" ${S}/>${E(30, 52, 2.2)}${E(36, 50, 2.2)}`;
    } else if (kind === 'bird') {
      const bat = /蝠/.test(n);
      body = `<path d="M44 70 L42 88 M42 88 L36 90 M42 88 L46 92 M58 70 L58 88 M58 88 L52 90 M58 88 L62 92" stroke="${D}" stroke-width="2.6" fill="none"/>
<path d="M72 54 L98 66 L94 58 L98 52 Z" fill="${G}" ${S}/>
<path d="M26 46 Q30 30 52 34 Q78 38 78 56 Q74 72 50 72 Q30 70 26 46 Z" fill="${G}" ${S}/>
<path d="M40 44 Q56 6 ${bat ? 74 : 92} 4 Q${bat ? 80 : 80} 22 ${bat ? 86 : 84} 28 Q70 30 72 44 Q60 46 40 44 Z" fill="${G}" ${S}/>
<path d="M50 40 Q62 18 80 10 M56 42 Q68 26 82 22" stroke="${A}" stroke-width="2" fill="none" opacity=".7"/>
<path d="M16 34 Q16 22 28 22 Q38 24 38 34 Q38 44 28 46 Q18 46 16 34 Z" fill="${G}" ${S}/>
<path d="M17 32 L4 36 L16 39 Z" fill="${bat ? D : '#f0c45a'}" ${S}/>${E(25, 31)}
${/鹤/.test(n) ? `<circle cx="28" cy="22" r="3.5" fill="#e0304a"/>` : ''}`;
    } else if (kind === 'fish') {
      body = `<path d="M78 50 L98 32 Q92 52 98 72 Z" fill="${G}" ${S}/>
<path d="M44 34 Q54 16 70 26 L64 36 Z M48 70 Q56 82 66 74 L60 66 Z" fill="${G}" ${S}/>
<path d="M8 52 Q24 26 56 30 Q80 34 82 52 Q80 70 56 74 Q24 78 8 52 Z" fill="${G}" ${S}/>
<path d="M30 40 Q36 52 30 64 M44 36 Q50 52 44 70 M58 38 Q64 52 58 68" stroke="${A}" stroke-width="1.8" fill="none" opacity=".6"/>
<path d="M14 56 Q30 68 56 68" stroke="#fff" stroke-width="2" opacity=".2" fill="none"/>${E(20, 48)}<path d="M8 54 Q14 56 18 54" stroke="${D}" stroke-width="1.6" fill="none"/>`;
    } else {
      const ghost = /魂|鬼|灵/.test(n) && !/将|王/.test(n), giant = /傀|巨人|熊|猿|魈|山君/.test(n), armed = /兵|将|卒|统领|王|尊|魔/.test(n);
      const horns = /魔|鬼|尊|山君|妖/.test(n) ? `<path d="M36 14 Q30 0 22 2 Q30 8 32 18 Z M52 14 Q58 0 66 2 Q58 8 56 18 Z" fill="#f3e6c8" ${S}/>` : '';
      body = `${armed ? `<path d="M14 94 L22 6" stroke="#5a3a1a" stroke-width="3.4" stroke-linecap="round"/><path d="M22 6 L18 -6 L28 4 Z" fill="#d9dde6" ${S}/>` : ''}
${ghost ? `<path d="M26 44 Q24 70 34 80 Q30 92 44 96 Q48 86 56 94 Q62 84 70 90 Q66 70 64 44 Z" fill="${G}" ${S} opacity=".85"/>`
          : `<path d="M30 74 L26 94 H38 L42 76 M52 76 L56 94 H68 L62 74" fill="${D}" ${S}/><path d="M${giant ? 18 : 24} 40 Q44 30 ${giant ? 72 : 66} 40 L${giant ? 74 : 68} 78 Q44 84 ${giant ? 16 : 22} 78 Z" fill="${G}" ${S}/>`}
${ghost ? '' : `<path d="M28 50 H62 M30 58 H60" stroke="${A}" stroke-width="2" opacity=".6"/>`}
<path d="M${giant ? 18 : 24} 42 Q10 56 16 70" stroke="${D}" stroke-width="${giant ? 10 : 7}" stroke-linecap="round" fill="none"/><path d="M${giant ? 72 : 66} 42 Q80 58 72 70" stroke="${D}" stroke-width="${giant ? 10 : 7}" stroke-linecap="round" fill="none"/>
<path d="M30 22 Q30 6 44 6 Q58 6 58 22 Q58 38 44 40 Q30 38 30 22 Z" fill="${G}" ${S}/>${horns}
${E(38, 22, 2.4)}${E(50, 22, 2.4)}<path d="M38 32 Q44 35 50 32" stroke="${D}" stroke-width="1.8" fill="none"/>`;
    }
    const aura = boss ? `<ellipse cx="50" cy="56" rx="54" ry="46" fill="url(#h${k})"/>` : elite ? `<ellipse cx="50" cy="56" rx="50" ry="42" fill="url(#h${k})"/>` : '';
    return `<svg viewBox="-6 -10 112 112" class="cre"><defs>
<linearGradient id="b${k}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${A}"/><stop offset=".55" stop-color="${p[0]}"/><stop offset="1" stop-color="${D}"/></linearGradient>
<radialGradient id="h${k}"><stop offset="0" stop-color="${boss ? '#ffb43a' : '#b86bff'}" stop-opacity=".55"/><stop offset="1" stop-color="${boss ? '#ff6a2a' : '#7b2fbf'}" stop-opacity="0"/></radialGradient></defs>
${aura}<ellipse cx="50" cy="94" rx="34" ry="5" fill="#000" opacity=".35"/>${body}</svg>`;
  }
  // 主角（侧身朝右，法修持扇、体修持剑）
  function hero(path) {
    const k = id(), fa = path !== '体修', c = fa ? ['#9cc2f4', '#3b6db3', '#1f3f6e'] : ['#f4a493', '#b23a2c', '#5e1a12'];
    const weapon = fa
      ? `<g transform="translate(70 46) rotate(-20)"><path d="M0 0 L-14 -22 A26 26 0 0 1 14 -22 Z" fill="#f4ecd8" stroke="#8a6a2a" stroke-width="1.4"/><path d="M0 0 L-7 -24 M0 0 L0 -26 M0 0 L7 -24" stroke="#8a6a2a" stroke-width=".9"/><path d="M-12 -20 A24 24 0 0 1 12 -20" stroke="${c[1]}" stroke-width="3" fill="none"/></g>`
      : `<path d="M66 54 L98 14" stroke="#e8eef6" stroke-width="3.6" stroke-linecap="round"/><path d="M66 54 L98 14" stroke="#fff" stroke-width="1" opacity=".8"/><path d="M62 52 L72 60 M64 58 L60 64" stroke="#c49a4e" stroke-width="3" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 100 110" class="hero"><defs>
<linearGradient id="r${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf6ea"/><stop offset="1" stop-color="#d9cdb4"/></linearGradient>
<linearGradient id="o${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
<radialGradient id="g${k}"><stop offset="0" stop-color="${c[0]}" stop-opacity=".8"/><stop offset="1" stop-color="${c[1]}" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="46" cy="100" rx="34" ry="8" fill="url(#g${k})"/><ellipse cx="46" cy="101" rx="22" ry="3.5" fill="#000" opacity=".35"/>
<path d="M30 30 Q14 60 18 100 Q30 92 36 100 Q40 70 38 40 Z" fill="url(#o${k})" opacity=".85"/>
<path d="M34 38 Q46 32 58 38 L66 98 Q46 104 26 98 Z" fill="url(#r${k})" stroke="#8a7a5a" stroke-width="1"/>
<path d="M46 36 L44 98" stroke="${c[1]}" stroke-width="2.4"/><path d="M30 64 Q46 60 62 64" stroke="${c[1]}" stroke-width="4"/>
<path d="M28 96 Q46 102 66 96" stroke="${c[1]}" stroke-width="3" fill="none"/>
<path d="M56 42 Q66 46 68 54" stroke="url(#r${k})" stroke-width="7" stroke-linecap="round" fill="none"/>
<path d="M36 42 Q26 54 32 66" stroke="#e9dfc8" stroke-width="7" stroke-linecap="round" fill="none"/>
${weapon}
<path d="M36 20 Q36 8 47 8 Q58 8 58 20 Q58 32 47 33 Q36 32 36 20 Z" fill="#f3e3c8"/>
<path d="M35 20 Q34 6 47 5 Q56 5 58 14 Q50 10 44 14 Q40 18 40 26 Z" fill="#1d1711"/><path d="M38 14 Q30 30 34 44" stroke="#1d1711" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="46" cy="4" r="4" fill="#1d1711"/><path d="M42 4 H52" stroke="#c49a4e" stroke-width="1.6"/>
<circle cx="53" cy="20" r="1.4" fill="#1d1711"/></svg>`;
  }

  // ---------- 丹炉页：大炉 ----------
  function bigFurnace(which) {
    if (which === 'forge') return `<svg viewBox="0 0 240 260" class="bigsv"><defs>
<linearGradient id="fs1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2622"/><stop offset=".45" stop-color="#6a625a"/><stop offset="1" stop-color="#1e1a16"/></linearGradient>
<linearGradient id="fs2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8a92"/><stop offset="1" stop-color="#2a2c34"/></linearGradient>
<radialGradient id="fg1" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#fff6c0"/><stop offset=".35" stop-color="#ffb040"/><stop offset="1" stop-color="#c0300a"/></radialGradient></defs>
<ellipse cx="120" cy="246" rx="100" ry="12" fill="#000" opacity=".5"/>
<path d="M96 20 H144 L140 70 H100 Z" fill="url(#fs1)" stroke="#120e0a" stroke-width="2"/><path d="M90 16 H150 V26 H90 Z" fill="#3a342e" stroke="#120e0a" stroke-width="2"/>
<path d="M40 236 L52 90 Q120 60 188 90 L200 236 Z" fill="url(#fs1)" stroke="#120e0a" stroke-width="2.5"/>
${[110, 140, 170, 200].map(y => `<path d="M${46 + (236 - y) * .05} ${y} H${194 - (236 - y) * .05}" stroke="#120e0a" stroke-width="1.5" opacity=".6"/>`).join('')}
${[[70, 100], [120, 96], [168, 100], [86, 128], [150, 128], [64, 158], [176, 158]].map(([x, y]) => `<rect x="${x - 14}" y="${y}" width="28" height="16" rx="3" fill="none" stroke="#120e0a" stroke-width="1.2" opacity=".5"/>`).join('')}
<path d="M80 236 V176 Q120 136 160 176 V236 Z" fill="#100806" stroke="#120e0a" stroke-width="2"/>
<path class="ffire" d="M86 236 V184 Q120 150 154 184 V236 Z" fill="url(#fg1)"/>
<path d="M30 236 H210 V246 H30 Z" fill="#2a2420" stroke="#120e0a" stroke-width="2"/>
<g transform="translate(176 206)"><path d="M-30 26 H34 L28 14 H-24 Z" fill="url(#fs2)" stroke="#111" stroke-width="1.5"/><path d="M-36 2 H40 Q44 14 30 14 H-26 Q-40 10 -36 2 Z" fill="url(#fs2)" stroke="#111" stroke-width="1.5"/></g>
<g transform="translate(60 196) rotate(-30)"><rect x="-4" y="-4" width="8" height="44" rx="3" fill="#6b4a2a" stroke="#2a1a0a"/><rect x="-14" y="-14" width="28" height="14" rx="3" fill="url(#fs2)" stroke="#111"/></g>
</svg>`;
    return `<svg viewBox="0 0 240 280" class="bigsv"><defs>
<linearGradient id="bz1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2a16"/><stop offset=".35" stop-color="#c8a060"/><stop offset=".55" stop-color="#f0d89a"/><stop offset="1" stop-color="#3a2810"/></linearGradient>
<linearGradient id="bz2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1e10"/><stop offset=".5" stop-color="#9a7a40"/><stop offset="1" stop-color="#22180c"/></linearGradient>
<radialGradient id="bzg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8d0"/><stop offset=".4" stop-color="#ffc050"/><stop offset="1" stop-color="#e0501a" stop-opacity=".2"/></radialGradient>
<radialGradient id="bzf" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="#fff2b0"/><stop offset=".3" stop-color="#ffa030"/><stop offset=".7" stop-color="#e0401a" stop-opacity=".8"/><stop offset="1" stop-color="#e0401a" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="120" cy="266" rx="96" ry="12" fill="#000" opacity=".5"/>
<g class="ffire"><path d="M80 262 Q70 236 92 220 Q88 238 104 244 Q100 222 120 206 Q118 230 136 240 Q140 222 150 218 Q170 236 160 262 Z" fill="url(#bzf)"/></g>
<path d="M66 196 Q52 232 40 262 H58 Q66 236 82 210 Z M174 196 Q188 232 200 262 H182 Q174 236 158 210 Z M110 214 L108 262 H132 L130 214 Z" fill="url(#bz2)" stroke="#1a1208" stroke-width="2"/>
<path d="M36 262 Q48 254 62 262 Z M178 262 Q192 254 204 262 Z M102 262 Q120 254 138 262 Z" fill="#1a1208"/>
<path d="M44 92 Q16 92 18 124 Q20 146 46 148 L50 136 Q32 134 32 122 Q32 104 48 106 Z M196 92 Q224 92 222 124 Q220 146 194 148 L190 136 Q208 134 208 122 Q208 104 192 106 Z" fill="url(#bz2)" stroke="#1a1208" stroke-width="2"/>
<path d="M40 100 H200 Q206 186 158 212 Q120 226 82 212 Q34 186 40 100 Z" fill="url(#bz1)" stroke="#1a1208" stroke-width="2.5"/>
<path d="M44 118 H196" stroke="#1a1208" stroke-width="2"/><path d="M46 124 H194" stroke="#f8e6b0" stroke-width="1" opacity=".6"/>
${Array.from({ length: 9 }, (_, i) => `<path d="M${50 + i * 17} 112 q4 -6 8 0 q4 6 8 0" stroke="#3a2810" stroke-width="1.6" fill="none"/>`).join('')}
<path d="M58 176 Q90 196 120 196 Q150 196 182 176" stroke="#3a2810" stroke-width="1.6" fill="none" opacity=".6"/>
<g transform="translate(120 156)"><path d="M0 -32 L23 -23 L32 0 L23 23 L0 32 L-23 23 L-32 0 L-23 -23 Z" fill="#1a1208" stroke="#f0d89a" stroke-width="2"/>
<circle class="fcore" r="22" fill="url(#bzg)"/><path d="M0 -14 Q8 -4 0 6 Q-8 -4 0 -14 Z M0 6 Q6 12 0 16 Q-6 12 0 6 Z" fill="#fff8d0" opacity=".8"/></g>
<path d="M34 90 H206 L198 102 H42 Z" fill="url(#bz2)" stroke="#1a1208" stroke-width="2"/>
<path d="M52 90 Q60 64 120 60 Q180 64 188 90 Z" fill="url(#bz1)" stroke="#1a1208" stroke-width="2"/>
<path d="M70 62 Q66 50 80 46 H160 Q174 50 170 62" fill="url(#bz2)" stroke="#1a1208" stroke-width="2"/>
<path d="M60 48 Q90 40 120 26 Q150 40 180 48 Q150 46 120 36 Q90 46 60 48 Z" fill="url(#bz1)" stroke="#1a1208" stroke-width="1.6"/>
<path d="M108 30 Q106 20 120 12 Q134 20 132 30 Z" fill="url(#bz2)" stroke="#1a1208" stroke-width="1.6"/>
<circle cx="120" cy="8" r="7" fill="url(#bzg)" class="fcore"/>
</svg>`;
  }
  return { bigFurnace, creature, hero, kindOf, avatar, stone, power, nav, seal, aura, furnace, monster, landscape, mapThumb };
})();
