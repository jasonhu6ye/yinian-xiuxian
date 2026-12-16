// 一念修仙：物品图标（全部为手绘矢量 SVG，按境界配色、按品质加边框光效）
const Icons = (() => {
  let uid = 0;
  const PAL = { // 主色、亮色、暗色、点缀
    练气: ['#4f8f5a', '#a8dcaa', '#21412a', '#d9c27a'],
    筑基: ['#5aa6c8', '#d4f1fb', '#1d4a60', '#f0fbff'],
    结丹: ['#c9472f', '#ffb58c', '#5a170d', '#ffd36b'],
    元婴: ['#2f6496', '#93c4ea', '#10243b', '#72e3d2'],
    化神: ['#7a3fc0', '#d6b8ff', '#2b144d', '#ffe27a'],
    返虚: ['#6d7190', '#ebe8ff', '#22233a', '#f3d58a'],
  };
  const QC = ['#a4aab2', '#46b862', '#4a8ff0', '#a866f0', '#eab04a'];
  const QBG = [['#3d4148', '#22252a'], ['#24452e', '#132519'], ['#1e3a66', '#0f1d36'], ['#3e2366', '#1e1136'], ['#5c4012', '#2c1e08']];

  function frame(q, id, inner) {
    const c = QC[q], bg = QBG[q];
    return `<svg viewBox="0 0 64 64" class="icon q${q}" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="bg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient>
<radialGradient id="gl${id}" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="${c}" stop-opacity="${0.18 + q * 0.07}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
<linearGradient id="bd${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient>
</defs>
<rect x="1.5" y="1.5" width="61" height="61" rx="10" fill="url(#bg${id})"/>
<rect x="1.5" y="1.5" width="61" height="61" rx="10" fill="url(#gl${id})"/>
<ellipse cx="32" cy="56" rx="17" ry="3.2" fill="#000" opacity=".35"/>
${inner}
<path d="M8 4.5h48" stroke="#fff" stroke-opacity=".18" stroke-width="1.2" stroke-linecap="round"/>
<rect x="1.5" y="1.5" width="61" height="61" rx="10" fill="none" stroke="url(#bd${id})" stroke-width="${q >= 3 ? 2.6 : 2}"/>
${q === 4 ? `<path d="M6 14 L6 6 L14 6 M50 6 L58 6 L58 14 M58 50 L58 58 L50 58 M14 58 L6 58 L6 50" fill="none" stroke="#ffe7a8" stroke-width="1.4"/>` : ''}
</svg>`;
  }
  const grad = (id, a, b, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rad = (id, a, b, cx = .35, cy = .3) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;

  const DRAW = {
    扇(p, id) {
      let ribs = '';
      for (let i = 0; i <= 8; i++) {
        const a = (-155 + i * 16.25) * Math.PI / 180;
        ribs += `<line x1="32" y1="50" x2="${(32 + 34 * Math.cos(a)).toFixed(1)}" y2="${(50 + 34 * Math.sin(a)).toFixed(1)}" stroke="${p[2]}" stroke-width=".9" opacity=".7"/>`;
      }
      return `<defs>${grad('f' + id, p[1], p[0], 0, 1)}${grad('fe' + id, p[3], p[0], 1, 0)}</defs>
<path d="M32 50 L1.2 35.6 A34 34 0 0 1 62.8 35.6 Z" fill="url(#f${id})" stroke="${p[2]}" stroke-width="1.2"/>
<path d="M4.5 33.5 A31 31 0 0 1 59.5 33.5" fill="none" stroke="url(#fe${id})" stroke-width="3" opacity=".9"/>
${ribs}
<path d="M14 30 Q22 22 30 27 Q36 31 44 24" fill="none" stroke="${p[3]}" stroke-width="1.3" opacity=".75"/>
<circle cx="32" cy="50" r="3.2" fill="${p[3]}" stroke="${p[2]}"/>
<path d="M32 53 Q33 57 30 60" stroke="${p[3]}" stroke-width="1.4" fill="none"/>`;
    },
    剑(p, id) {
      return `<defs>${grad('b' + id, '#ffffff', p[1], 1, 0)}${grad('h' + id, p[0], p[2])}</defs>
<path d="M50 9 L54 13 L25 42 L20 39 Z" fill="url(#b${id})" stroke="${p[2]}" stroke-width="1"/>
<path d="M51.5 10.5 L23 40" stroke="${p[0]}" stroke-width="1" opacity=".7"/>
<path d="M14 36 L28 50 L31 47 L17 33 Z" fill="${p[3]}" stroke="${p[2]}" stroke-width="1"/>
<path d="M21 43 L11 53" stroke="url(#h${id})" stroke-width="5.5" stroke-linecap="round"/>
<path d="M19 45 L17 43 M16.5 47.5 L14.5 45.5 M14 50 L12 48" stroke="${p[1]}" stroke-width="1" opacity=".8"/>
<circle cx="9.5" cy="54.5" r="3" fill="${p[3]}" stroke="${p[2]}"/>
<path d="M48 12 L52 9" stroke="#fff" stroke-width="1.2" opacity=".9"/>`;
    },
    物防甲(p, id) {
      let sc = '';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const x = 21 + c * 7.3 + (r % 2 ? 3.6 : 0), y = 26 + r * 6;
        if (x < 47) sc += `<path d="M${x - 3.4} ${y} A3.6 3.6 0 0 0 ${x + 3.4} ${y}" fill="none" stroke="${p[2]}" stroke-width="1" opacity=".8"/>`;
      }
      return `<defs>${grad('a' + id, p[1], p[0], 0, 1)}${grad('s' + id, p[0], p[2], 0, 1)}</defs>
<path d="M14 16 Q20 11 26 12 L32 17 L38 12 Q44 11 50 16 L53 30 L46 32 L46 52 L18 52 L18 32 L11 30 Z" fill="url(#a${id})" stroke="${p[2]}" stroke-width="1.3"/>
<path d="M11 30 L14 16 Q20 11 26 12 L22 24 Z M53 30 L50 16 Q44 11 38 12 L42 24 Z" fill="url(#s${id})" stroke="${p[2]}" stroke-width="1"/>
${sc}
<path d="M18 44 H46" stroke="${p[3]}" stroke-width="2.4"/>
<circle cx="32" cy="44" r="2.6" fill="${p[3]}" stroke="${p[2]}"/>
<path d="M26 12 L32 17 L38 12" fill="none" stroke="${p[3]}" stroke-width="1.4"/>`;
    },
    法防甲(p, id) {
      return `<defs>${grad('a' + id, p[1], p[0], 0, 1)}${rad('o' + id, '#fff', p[0], .5, .5)}</defs>
<path d="M22 12 L32 18 L42 12 Q50 16 52 24 L46 28 L48 54 L16 54 L18 28 L12 24 Q14 16 22 12 Z" fill="url(#a${id})" stroke="${p[2]}" stroke-width="1.3"/>
<path d="M22 12 L32 30 L42 12" fill="none" stroke="${p[3]}" stroke-width="2"/>
<path d="M32 30 L32 54" stroke="${p[2]}" stroke-width="1" opacity=".6"/>
<circle cx="32" cy="38" r="6.5" fill="url(#o${id})" stroke="${p[3]}" stroke-width="1.3"/>
<path d="M28 38 Q32 33 36 38 Q32 43 28 38 Z" fill="none" stroke="${p[2]}" stroke-width="1"/>
<path d="M18 48 Q25 45 32 48 Q39 51 46 48" fill="none" stroke="${p[3]}" stroke-width="1.3" opacity=".8"/>`;
    },
    法玉佩(p, id) {
      return `<defs>${rad('j' + id, p[1], p[0])}</defs>
<path d="M32 4 L32 12" stroke="${p[3]}" stroke-width="1.6"/>
<circle cx="32" cy="31" r="18" fill="url(#j${id})" stroke="${p[2]}" stroke-width="1.3"/>
<circle cx="32" cy="31" r="6" fill="#0d1118" stroke="${p[2]}" stroke-width="1.2"/>
<path d="M18 26 Q22 18 30 18 M46 36 Q42 44 34 44 M20 38 Q17 31 22 25 M44 24 Q47 31 42 37" fill="none" stroke="${p[2]}" stroke-width="1.2" opacity=".65"/>
<path d="M21 22 Q25 17 30 16" stroke="#fff" stroke-width="1.6" opacity=".6" fill="none"/>
<path d="M32 49 L32 53" stroke="${p[3]}" stroke-width="1.6"/>
<path d="M28 53 L36 53 L34 62 L30 62 Z" fill="${p[3]}" opacity=".9"/>`;
    },
    武玉佩(p, id) {
      return `<defs>${grad('j' + id, p[1], p[0])}</defs>
<path d="M32 4 L32 10" stroke="${p[3]}" stroke-width="1.6"/>
<path d="M20 10 H44 L48 14 V44 L44 48 H20 L16 44 V14 Z" fill="url(#j${id})" stroke="${p[2]}" stroke-width="1.3"/>
<path d="M21 15 H43 V43 H21 Z" fill="none" stroke="${p[2]}" stroke-width="1" opacity=".6"/>
<path d="M25 22 L32 18 L39 22 L39 30 L32 36 L25 30 Z" fill="none" stroke="${p[2]}" stroke-width="1.4"/>
<path d="M28 26 L32 24 L36 26 M28 30 L32 32 L36 30" stroke="${p[2]}" stroke-width="1" fill="none"/>
<path d="M19 14 L19 30" stroke="#fff" stroke-width="1.4" opacity=".5"/>
<path d="M32 48 L32 52" stroke="${p[3]}" stroke-width="1.6"/>
<path d="M28 52 L36 52 L34 62 L30 62 Z" fill="${p[3]}" opacity=".9"/>`;
    },
    符(p, id) {
      return `<defs>${grad('t' + id, '#f8efcf', p[1], 0, 1)}</defs>
<g transform="rotate(-8 32 32)">
<rect x="19" y="6" width="26" height="50" rx="1.5" fill="url(#t${id})" stroke="${p[2]}" stroke-width="1.2"/>
<rect x="22" y="9" width="20" height="44" fill="none" stroke="${p[0]}" stroke-width="1.2"/>
<path d="M32 13 Q26 18 32 21 Q38 24 32 28 M27 31 H37 M32 31 Q29 38 33 41 Q37 44 31 48 M28 36 Q32 34 36 37" fill="none" stroke="#a3261c" stroke-width="1.8" stroke-linecap="round"/>
<circle cx="32" cy="13" r="1.4" fill="#a3261c"/>
</g>
<path d="M44 8 Q52 14 50 24" stroke="${p[1]}" stroke-width="1.4" fill="none" opacity=".7"/>`;
    },
    盘(p, id) {
      let ticks = '';
      for (let i = 0; i < 24; i++) {
        const a = i * 15 * Math.PI / 180, r1 = 17, r2 = i % 3 ? 19 : 21;
        ticks += `<line x1="${(32 + r1 * Math.cos(a)).toFixed(1)}" y1="${(31 + r1 * Math.sin(a)).toFixed(1)}" x2="${(32 + r2 * Math.cos(a)).toFixed(1)}" y2="${(31 + r2 * Math.sin(a)).toFixed(1)}" stroke="${p[2]}" stroke-width="1"/>`;
      }
      return `<defs>${rad('d' + id, p[1], p[0])}${rad('c' + id, '#fff', p[3], .5, .5)}</defs>
<circle cx="32" cy="31" r="24" fill="url(#d${id})" stroke="${p[2]}" stroke-width="1.4"/>
<circle cx="32" cy="31" r="21.5" fill="none" stroke="${p[3]}" stroke-width="1"/>
${ticks}
<circle cx="32" cy="31" r="12" fill="none" stroke="${p[2]}" stroke-width="1.1"/>
<path d="M32 21 L35 31 L32 41 L29 31 Z" fill="${p[3]}" stroke="${p[2]}" stroke-width=".8"/>
<circle cx="32" cy="31" r="3" fill="url(#c${id})"/>
<path d="M14 22 A21 21 0 0 1 26 11" stroke="#fff" stroke-width="1.8" opacity=".45" fill="none"/>`;
    },
    葫芦(p, id) {
      return `<defs>${rad('g' + id, p[1], p[0])}</defs>
<path d="M29 8 h6 v5 h-6 z" fill="${p[3]}" stroke="${p[2]}"/>
<path d="M32 13 C22 13 22 27 28 29 C14 32 14 56 32 56 C50 56 50 32 36 29 C42 27 42 13 32 13 Z" fill="url(#g${id})" stroke="${p[2]}" stroke-width="1.3"/>
<path d="M25.5 29.5 Q32 32 38.5 29.5" stroke="${p[3]}" stroke-width="2.4" fill="none"/>
<path d="M37 31 Q44 34 46 26 Q48 20 52 22" stroke="${p[3]}" stroke-width="1.3" fill="none"/>
<path d="M51 22 l2 6 l-4 0 z" fill="${p[3]}"/>
<path d="M24 40 Q23 33 28 32 M27 18 Q28 15 31 15" stroke="#fff" stroke-width="1.8" opacity=".55" fill="none"/>`;
    },
    鼎(p, id) {
      return `<defs>${grad('d' + id, p[1], p[2], 0, 1)}</defs>
<path d="M16 18 Q14 10 20 12 M48 18 Q50 10 44 12" stroke="${p[0]}" stroke-width="3" fill="none"/>
<path d="M12 20 H52 L49 25 H15 Z" fill="${p[3]}" stroke="${p[2]}" stroke-width="1"/>
<path d="M15 25 H49 Q48 44 32 46 Q16 44 15 25 Z" fill="url(#d${id})" stroke="${p[2]}" stroke-width="1.3"/>
<path d="M17 31 H47" stroke="${p[3]}" stroke-width="1.4" opacity=".8"/>
<path d="M22 35 Q26 31 30 35 Q34 39 38 35 Q41 32 43 34" stroke="${p[3]}" stroke-width="1.1" fill="none" opacity=".8"/>
<path d="M20 43 L17 55 M32 46 L32 56 M44 43 L47 55" stroke="${p[2]}" stroke-width="3.2" stroke-linecap="round"/>
<path d="M28 18 Q26 12 30 9 M34 18 Q36 13 33 8" stroke="${p[1]}" stroke-width="1.2" fill="none" opacity=".6"/>
<path d="M18 27 Q19 38 25 42" stroke="#fff" stroke-width="1.5" opacity=".4" fill="none"/>`;
    },
    链(p, id) {
      let links = '';
      const pts = [[14, 50], [22, 41], [31, 32], [40, 23], [49, 14]];
      pts.forEach(([x, y], i) => {
        const rot = i % 2 ? 45 : -45;
        links += `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="4.2" transform="rotate(${rot} ${x} ${y})" fill="none" stroke="url(#l${id})" stroke-width="3"/>
<ellipse cx="${x}" cy="${y}" rx="7.5" ry="4.2" transform="rotate(${rot} ${x} ${y})" fill="none" stroke="#fff" stroke-width=".7" opacity=".5"/>`;
      });
      return `<defs>${grad('l' + id, p[1], p[2])}</defs>${links}
<path d="M53 10 Q58 4 54 2" stroke="${p[3]}" stroke-width="2.2" fill="none"/>
<circle cx="11" cy="53" r="3.5" fill="${p[3]}" stroke="${p[2]}"/>`;
    },
    鼓(p, id) {
      let studs = '';
      for (let i = 0; i < 7; i++) studs += `<circle cx="${15 + i * 5.7}" cy="${i % 2 ? 26.5 : 27}" r="1.2" fill="${p[3]}"/>`;
      return `<defs>${grad('s' + id, p[0], p[2], 1, 0)}${rad('t' + id, '#f3e6c8', '#c9ae78', .5, .4)}</defs>
<path d="M12 22 V44 Q32 54 52 44 V22" fill="url(#s${id})" stroke="${p[2]}" stroke-width="1.3"/>
<ellipse cx="32" cy="22" rx="20" ry="7" fill="url(#t${id})" stroke="${p[2]}" stroke-width="1.3"/>
<ellipse cx="32" cy="22" rx="9" ry="3" fill="none" stroke="${p[0]}" stroke-width="1.2"/>
${studs}
<path d="M14 40 Q32 48 50 40" stroke="${p[3]}" stroke-width="1.3" fill="none"/>
<path d="M18 30 L18 42" stroke="#fff" stroke-width="1.5" opacity=".35"/>
<path d="M40 12 L54 3 M44 14 L58 7" stroke="#8a5a2b" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="54" cy="3.5" r="2" fill="${p[3]}"/><circle cx="58" cy="7" r="2" fill="${p[3]}"/>`;
    },
    修为丹(p, id) {
      return `<defs>${rad('p' + id, p[1], p[0])}<radialGradient id="a${id}" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="${p[1]}" stop-opacity=".5"/><stop offset="1" stop-color="${p[1]}" stop-opacity="0"/></radialGradient></defs>
<circle cx="32" cy="31" r="22" fill="url(#a${id})"/>
<circle cx="32" cy="31" r="15" fill="url(#p${id})" stroke="${p[2]}" stroke-width="1.2"/>
<path d="M22 33 Q26 25 33 26 Q40 27 41 33" stroke="${p[3]}" stroke-width="1.4" fill="none" opacity=".8"/>
<path d="M24 37 Q31 41 39 37" stroke="${p[2]}" stroke-width="1" fill="none" opacity=".5"/>
<ellipse cx="26.5" cy="24.5" rx="4.5" ry="2.8" transform="rotate(-30 26.5 24.5)" fill="#fff" opacity=".75"/>`;
    },
    破境丹(p, id) {
      return `<defs>${rad('p' + id, p[1], p[0])}${grad('r' + id, '#fff2c2', '#d49a2a')}</defs>
<circle cx="32" cy="31" r="21" fill="none" stroke="${p[3]}" stroke-width="1" stroke-dasharray="3 3" opacity=".8"/>
<circle cx="32" cy="31" r="15" fill="url(#p${id})" stroke="${p[2]}" stroke-width="1.2"/>
<ellipse cx="32" cy="31" rx="17.5" ry="5" fill="none" stroke="url(#r${id})" stroke-width="2.4" transform="rotate(-20 32 31)"/>
<path d="M30 18 L33 25 L29 29 L34 35 L31 44" stroke="#fff3c4" stroke-width="1.4" fill="none"/>
<ellipse cx="26" cy="24" rx="4" ry="2.4" transform="rotate(-30 26 24)" fill="#fff" opacity=".7"/>`;
    },
    妖丹(p, id) {
      const star = (x, y, r) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="#fff" opacity=".9"/>`;
      return `<defs>
<radialGradient id="ga${id}" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="${p[1]}" stop-opacity=".85"/><stop offset=".55" stop-color="${p[0]}" stop-opacity=".35"/><stop offset="1" stop-color="${p[0]}" stop-opacity="0"/></radialGradient>
<radialGradient id="go${id}" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".18" stop-color="${p[1]}"/><stop offset=".6" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[2]}"/></radialGradient>
<linearGradient id="gf${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p[0]}" stop-opacity=".9"/><stop offset="1" stop-color="${p[1]}" stop-opacity="0"/></linearGradient>
</defs>
<circle cx="32" cy="34" r="25" fill="url(#ga${id})"/>
<path d="M24 22 Q21 13 26 7 Q26 15 30 18 Z M33 19 Q32 9 38 4 Q36 13 39 19 Z M40 23 Q43 15 48 13 Q44 20 44 25 Z" fill="url(#gf${id})"/>
<ellipse cx="32" cy="35" rx="23" ry="7" transform="rotate(-18 32 35)" fill="none" stroke="${p[3]}" stroke-width="1" stroke-dasharray="1.5 3" opacity=".85"/>
<circle cx="32" cy="35" r="15.5" fill="url(#go${id})" stroke="${p[2]}" stroke-width="1"/>
<path d="M32 23.5 C39 25 41 33 35 36 C30 38.5 31 44 36 46 C27 46 22 39 26 33 C29 29 26 25 32 23.5 Z" fill="${p[3]}" opacity=".55"/>
<path d="M29 31 C31 28 35 28 36 31" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/>
<ellipse cx="26.5" cy="28" rx="5" ry="3" transform="rotate(-35 26.5 28)" fill="#fff" opacity=".8"/>
<circle cx="38" cy="42" r="1.4" fill="#fff" opacity=".6"/>
<path d="M17 44 A15.5 15.5 0 0 0 47 44" fill="none" stroke="${p[2]}" stroke-width="2" opacity=".35"/>
${star(51, 20, 3.2)}${star(13, 27, 2.4)}${star(49, 49, 2)}`;
    },
    兽材(p, id) {
      return `<defs>${grad('h' + id, '#f4ead2', '#b49b72')}${grad('k' + id, p[1], p[0])}</defs>
<path d="M12 44 Q18 30 34 28 Q48 26 54 36 Q46 33 38 36 Q26 40 22 50 Z" fill="url(#k${id})" stroke="${p[2]}" stroke-width="1.2"/>
<path d="M20 40 Q30 33 44 33" stroke="${p[2]}" stroke-width="1" fill="none" opacity=".5"/>
<path d="M28 8 Q44 12 46 30 Q40 20 30 18 Z" fill="url(#h${id})" stroke="#6b5636" stroke-width="1.2"/>
<path d="M33 12 Q40 15 43 22" stroke="#fff" stroke-width="1.2" opacity=".6" fill="none"/>
<path d="M10 50 L16 44 M14 54 L20 48" stroke="${p[3]}" stroke-width="1.4"/>`;
    },
    灵石() {
      return `<defs>${grad('c1', '#e9fffb', '#3fb8b0')}${grad('c2', '#bff7ef', '#1f7f86')}${grad('c3', '#d9fff6', '#2b9a98')}</defs>
<path d="M22 50 L16 34 L24 18 L32 34 L28 50 Z" fill="url(#c2)" stroke="#0f4a52" stroke-width="1.1"/>
<path d="M30 52 L26 30 L36 8 L46 30 L40 52 Z" fill="url(#c1)" stroke="#0f4a52" stroke-width="1.2"/>
<path d="M36 8 L36 52 M26 30 L46 30" stroke="#0f4a52" stroke-width=".8" opacity=".5"/>
<path d="M42 52 L40 38 L48 26 L54 40 L50 52 Z" fill="url(#c3)" stroke="#0f4a52" stroke-width="1.1"/>
<path d="M33 14 L29 28" stroke="#fff" stroke-width="1.6" opacity=".8"/>`;
    },
    引魔香() {
      return `<defs>${grad('x1', '#7a4a2a', '#3a1f10', 0, 1)}${grad('x2', '#d9b36a', '#8a6020', 0, 1)}</defs>
<path d="M32 40 L32 16" stroke="#6b3b1f" stroke-width="2.4"/>
<circle cx="32" cy="15" r="1.8" fill="#ff6a3a"/>
<path d="M32 13 Q26 10 30 7 Q34 4 31 2 M32 13 Q38 10 35 6" stroke="#b9a7d8" stroke-width="1.4" fill="none" opacity=".75"/>
<path d="M18 40 H46 L42 52 H22 Z" fill="url(#x2)" stroke="#5a3a10" stroke-width="1.2"/>
<path d="M16 38 H48 V41 H16 Z" fill="url(#x1)"/>
<path d="M24 44 Q32 48 40 44" stroke="#5a3a10" stroke-width="1" fill="none"/>`;
    },
  };

  // type: 装备/法宝类型（扇 剑 物防甲 法防甲 玉佩 符 盘 葫芦 鼎 链 鼓），或 修为丹 破境丹 妖丹 兽材 灵石 引魔香
  function get(type, realm, q, path) {
    const id = 'i' + (uid++);
    if (type === '玉佩') type = path === '体修' ? '武玉佩' : '法玉佩';
    const p = PAL[realm] || PAL['练气'];
    const d = DRAW[type];
    return frame(q == null ? 2 : q, id, d ? d(p, id) : '');
  }
  // 无边框版本（用于顶部小图标）
  function bare(type, realm, q) {
    const id = 'i' + (uid++), p = PAL[realm] || PAL['练气'], d = DRAW[type];
    return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${d ? d(p, id) : ''}</svg>`;
  }
  return { get, bare, PAL };
})();
