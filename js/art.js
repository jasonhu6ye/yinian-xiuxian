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
  return { avatar, stone, power, nav, seal, aura, furnace, monster, landscape, mapThumb };
})();
