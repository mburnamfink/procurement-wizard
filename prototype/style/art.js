// PROTOTYPE, throwaway. Planes and people drawn from game state (ADR 0018).
const INK = '#22303c', PAPER = '#efe6d0', RED = '#a8321f', MID = '#8d9a9c', PALE = '#c9cdbf';

/** p: { wing:'swept'|'delta'|'straight', engine:'old'|'new', radar:0|1|2, gun:'none'|'internal'|'pod', hook:bool, tanks:bool, misfit:bool } */
export function planeSide(p) {
  const r = [9, 14, 20][p.radar], fat = p.engine === 'new' ? 5 : 0, y = 80;
  const body = `M ${64 - r} ${y} Q 72 ${y - r} 104 ${y - r - 3} L 190 ${y - 22} L 330 ${y - 19 - fat} L 356 ${y - 13 - fat} L 356 ${y + 11 + fat} L 316 ${y + 17 + fat} L 150 ${y + 20} Q 92 ${y + 17} 72 ${y + 9} Z`;
  return `<svg viewBox="20 6 370 128" role="img">
    <path d="M 276 ${y - 18} L 322 18 L 350 18 L 346 ${y - 14} Z" fill="${INK}"/>
    <path d="M 334 24 L 346 24 L 345 38 L 329 38 Z" fill="${RED}"/>
    <path d="M 122 ${y - 17} Q 138 ${y - 40} 162 ${y - 37} Q 190 ${y - 34} 208 ${y - 20} Z" fill="${PALE}" stroke="${INK}" stroke-width="3"/>
    <path d="M 160 ${y - 37} L 164 ${y - 19}" stroke="${INK}" stroke-width="3"/>
    ${p.misfit ? `<path d="M 206 ${y - 18} Q 214 ${y - 43} 240 ${y - 41} Q 268 ${y - 40} 278 ${y - 17} Z" fill="${INK}"/><path d="M 216 ${y - 27} L 268 ${y - 27}" stroke="${MID}" stroke-width="1.5" stroke-dasharray="2 4"/>` : ''}
    <path d="${body}" fill="${INK}"/>
    <path d="M ${64 - r} ${y} Q 72 ${y - r} 96 ${y - r - 2} L 92 ${y + 14} Q 78 ${y + 12} 72 ${y + 9} Z" fill="${MID}"/>
    <path d="M ${64 - r} ${y} L 34 ${y}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M 152 ${y - 10} L 178 ${y - 12} L 176 ${y + 15} L 158 ${y + 14} Z" fill="${PAPER}"/><path d="M 160 ${y - 8} L 178 ${y - 9} L 176 ${y + 13} L 165 ${y + 12} Z" fill="${INK}"/>
    <path d="M 190 ${y + 6} L 300 ${y + 2} L 312 ${y + 7} L 214 ${y + 12} Z" fill="${MID}"/>
    <path d="M 310 ${y - 2} L 352 ${y - 5} L 366 ${y} L 324 ${y + 5} Z" fill="${MID}"/>
    <path d="M 356 ${y - 12 - fat} L 370 ${y - 8 - fat} L 370 ${y + 7 + fat} L 356 ${y + 10 + fat} Z" fill="${MID}"/>
    <circle cx="246" cy="${y - 6}" r="8" fill="${PAPER}"/><circle cx="246" cy="${y - 6}" r="3.6" fill="${RED}"/>
    ${p.gun === 'internal' ? `<path d="M 74 ${y + 8} L 110 ${y + 12}" stroke="${PAPER}" stroke-width="3"/>` : ''}
    ${p.gun === 'pod' ? `<g transform="translate(${p.tanks ? -36 : 0} 0)"><path d="M 196 ${y + 18} l 0 9 M 232 ${y + 18} l 0 9" stroke="${INK}" stroke-width="4"/><path d="M 172 ${y + 32} Q 178 ${y + 25} 190 ${y + 25} L 244 ${y + 25} L 258 ${y + 32} L 244 ${y + 39} L 190 ${y + 39} Q 178 ${y + 39} 172 ${y + 32} Z" fill="${RED}"/><path d="M 172 ${y + 32} L 154 ${y + 32}" stroke="${INK}" stroke-width="4"/></g>` : ''}
    ${p.tanks ? `<path d="M 262 ${y + 12} l 0 12" stroke="${INK}" stroke-width="5"/><path d="M 206 ${y + 29} Q 232 ${y + 19} 268 ${y + 21} Q 300 ${y + 23} 316 ${y + 29} Q 300 ${y + 37} 268 ${y + 38} Q 232 ${y + 38} 206 ${y + 29} Z" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/>` : ''}
    ${p.hook ? `<path d="M 304 ${y + 16} L 350 ${y + 37} q 8 3 8 -6" stroke="${RED}" stroke-width="4.5" fill="none" stroke-linecap="round"/>` : ''}
  </svg>`;
}

export function planeTop(p) {
  const r = [6, 8, 11][p.radar], w = p.engine === 'new' ? 15 : 11;
  const half = {
    swept: `M 100 118 L 184 196 L 184 216 L 100 186 Z`,
    delta: `M 100 96 L 176 208 L 176 216 L 100 216 Z`,
    straight: `M 100 122 L 188 134 L 188 158 L 100 164 Z`,
  }[p.wing];
  const tail = p.wing === 'delta' ? '' : `M 100 222 L 138 252 L 138 264 L 100 254 Z`;
  const side = `<path d="${half}" fill="${INK}"/><path d="${tail}" fill="${INK}"/>${p.tanks ? `<path d="M 146 148 q 6 -16 12 0 l 0 48 q -6 14 -12 0 Z" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/>` : ''}`;
  return `<svg viewBox="4 8 192 268" role="img">${side}<g transform="matrix(-1 0 0 1 200 0)">${side}</g>
    <path d="M 100 14 L 100 36" stroke="${INK}" stroke-width="2"/>
    <path d="M 100 ${36 - r} Q ${100 + r} 44 ${100 + r + 1} 66 L ${100 + w} 110 L ${100 + w} 246 L ${100 + w - 4} 266 L ${100 - w + 4} 266 L ${100 - w} 246 L ${100 - w} 110 L ${100 - r - 1} 66 Q ${100 - r} 44 100 ${36 - r} Z" fill="${INK}"/>
    <path d="M 100 68 q 7 10 6 24 l -3 12 -6 0 -3 -12 q -1 -14 6 -24 Z" fill="${PALE}"/>
    ${p.misfit ? `<ellipse cx="100" cy="134" rx="9" ry="21" fill="${MID}"/>` : ''}
    <path d="M 100 206 L 100 258" stroke="${MID}" stroke-width="4"/></svg>`;
}

/** mood: 'open' (public face) or 'closed' (door shut, the real offer) */
export function senator(mood) {
  const c = mood === 'closed';
  const wall = c ? '#46423a' : '#c8bd9d', skin = c ? '#c99a74' : '#dcae88', shade = c ? '#93664a' : '#c08e69', suit = c ? '#1b2530' : '#2f4152', hair = c ? '#c9c4b6' : '#f0ece0';
  return `<svg viewBox="0 0 260 300" role="img">
    <defs><clipPath id="f${mood}"><rect width="260" height="300"/></clipPath><radialGradient id="l${mood}" cx=".28" cy=".3" r=".85"><stop offset="0" stop-color="#ffd98a" stop-opacity=".62"/><stop offset=".55" stop-color="#ffd98a" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient></defs>
    <g clip-path="url(#f${mood})"><rect width="260" height="300" fill="${wall}"/>
    ${c ? `<rect x="190" y="40" width="70" height="260" fill="#2e2a24"/><rect x="201" y="54" width="48" height="84" fill="none" stroke="#46423a" stroke-width="3"/><circle cx="200" cy="176" r="5" fill="#d2a84a"/>`
        : `<rect x="190" y="40" width="70" height="260" fill="#fbf3d9"/><path d="M 190 40 L 208 54 L 208 300 L 190 300 Z" fill="#7a5a3c"/><circle cx="202" cy="180" r="4" fill="#d2a84a"/>`}
    <g transform="translate(12 22)"><path d="M 0 22 L 34 16 Q 62 -4 98 14 L 122 0 L 116 20 L 126 38 L 100 26 Q 66 40 36 22 Z" fill="${c ? '#2b3f4a' : '#54758a'}"/><path d="M 52 7 L 64 -10 L 88 8 Z" fill="${c ? '#2b3f4a' : '#3f5c6e'}"/><circle cx="44" cy="16" r="2.4" fill="${PAPER}"/></g>
    <g transform="${c ? 'translate(-12 12) rotate(-5 130 200) scale(1.07)' : ''}">
      <path d="M 22 306 Q 26 236 92 222 L 168 222 Q 234 236 238 306 Z" fill="${suit}"/>
      <path d="M 100 216 L 130 262 L 160 216 Z" fill="${hair}"/>
      <path d="M 108 222 L 130 300 L 84 232 Z M 152 222 L 130 300 L 176 232 Z" fill="${INK}" opacity=".75"/>
      <path d="M 130 236 L 106 224 L 106 250 Z M 130 236 L 154 224 L 154 250 Z" fill="${RED}"/><circle cx="130" cy="237" r="5.5" fill="#7d2315"/>
      <circle cx="188" cy="262" r="6.5" fill="${PAPER}"/><path d="M 184 262 h 8 M 188 258 v 8" stroke="${RED}" stroke-width="2"/>
      <ellipse cx="80" cy="144" rx="9" ry="16" fill="${shade}"/><ellipse cx="180" cy="144" rx="9" ry="16" fill="${shade}"/>
      <path d="M 82 122 Q 82 78 130 78 Q 178 78 178 122 L 180 176 Q 176 224 130 226 Q 84 224 80 176 Z" fill="${skin}"/>
      <path d="M 80 172 Q 82 224 130 226 Q 178 224 180 172 Q 170 206 130 207 Q 90 206 80 172 Z" fill="${shade}"/>
      <path d="M 78 128 Q 66 62 112 60 Q 134 44 164 62 Q 196 76 182 128 Q 176 98 152 96 Q 116 104 94 94 Q 82 104 78 128 Z" fill="${hair}"/>
      <path d="M 96 82 Q 126 90 160 74" stroke="${shade}" stroke-width="2" fill="none" opacity=".6"/>
      ${c ? `<path d="M 96 131 L 121 136" stroke="${hair}" stroke-width="7" stroke-linecap="round"/><path d="M 140 131 L 165 121" stroke="${hair}" stroke-width="7" stroke-linecap="round"/>
             <path d="M 100 147 h 17 M 143 147 h 17" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/><path d="M 101 155 q 8 5 16 0 M 143 155 q 8 5 16 0" stroke="${shade}" stroke-width="2.5" fill="none"/>
             <path d="M 112 192 Q 134 197 152 184" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`
          : `<path d="M 96 128 Q 108 119 120 127 M 140 127 Q 152 119 164 128" stroke="${hair}" stroke-width="7" stroke-linecap="round" fill="none"/>
             <circle cx="109" cy="145" r="4.5" fill="${INK}"/><circle cx="151" cy="145" r="4.5" fill="${INK}"/>
             <path d="M 103 182 Q 130 190 157 182 Q 152 208 130 208 Q 108 208 103 182 Z" fill="${INK}"/><path d="M 107 185 Q 130 192 153 185 L 151 193 Q 130 199 109 193 Z" fill="#fff"/>`}
      <path d="M 130 140 Q 118 166 124 171 Q 131 176 139 170" stroke="${shade}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${c ? '' : `<circle cx="96" cy="170" r="8" fill="${RED}" opacity=".22"/><circle cx="164" cy="170" r="8" fill="${RED}" opacity=".22"/>`}
    </g>${c ? `<rect width="260" height="300" fill="url(#l${mood})"/>` : ''}</g></svg>`;
}
