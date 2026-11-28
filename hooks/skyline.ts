// Builds the Service Guard skyline scene as one SVG string.
// Light mode: a clear morning over a cream horizon, brand-blue towers, drifting clouds.
// Dark mode: a navy night, a moon, stars and slowly warming windows.

const W = 1600
const H = 900

// Small seeded random so the skyline is the same every session.
function rng(seed: number) {
  let s = seed >>> 0

  return () => {
    s = (s * 1664525 + 1013904223) >>> 0

    return s / 4294967296
  }
}

type Layer = { cls: string; base: number; minH: number; maxH: number; minW: number; maxW: number; seed: number; windows: boolean }

const [FAR, MID, NEAR]: [Layer, Layer, Layer] = [
  { cls: 'far', base: H, minH: 150, maxH: 330, minW: 40, maxW: 90, seed: 7, windows: false },
  { cls: 'mid', base: H, minH: 110, maxH: 270, minW: 50, maxW: 110, seed: 21, windows: true },
  { cls: 'near', base: H, minH: 60, maxH: 190, minW: 60, maxW: 140, seed: 42, windows: true },
]

function layer(l: Layer): string {
  const r = rng(l.seed)
  const shapes: string[] = []
  const windows: string[] = []
  let x = -20

  while (x < W + 20) {
    const w = Math.round(l.minW + r() * (l.maxW - l.minW))
    const h = Math.round(l.minH + r() * (l.maxH - l.minH))
    const top = l.base - h
    const kind = r()

    shapes.push(`<rect x="${x}" y="${top}" width="${w}" height="${h}"/>`)

    // Roof details: a setback, a stepped crown or an antenna.
    if (kind < 0.25) {
      const sw = Math.round(w * 0.55)
      const sh = Math.round(20 + r() * 40)

      shapes.push(`<rect x="${x + Math.round((w - sw) / 2)}" y="${top - sh}" width="${sw}" height="${sh}"/>`)
    } else if (kind < 0.4) {
      const cx = x + w / 2

      shapes.push(`<path d="M${x} ${top}L${cx} ${top - Math.round(w * 0.4)}L${x + w} ${top}Z"/>`)
    } else if (kind < 0.55) {
      const cx = Math.round(x + w / 2)
      const ah = Math.round(30 + r() * 50)

      shapes.push(`<rect x="${cx - 2}" y="${top - ah}" width="4" height="${ah}"/>`)
      if (l.cls !== 'far') {
        windows.push(`<circle class="beacon" cx="${cx}" cy="${top - ah}" r="4"/>`)
      }
    }

    if (l.windows) {
      const cols = Math.max(2, Math.floor((w - 12) / 14))
      const rows = Math.floor((h - 16) / 20)
      const gx = (w - cols * 8) / (cols + 1)

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const roll = r()

          if (roll > 0.34) {
            continue
          }
          const wx = Math.round(x + gx + col * (8 + gx))
          const wy = top + 12 + row * 20
          // Most windows rest lit; a few slowly fade (t1..t3) on long, staggered cycles.
          const tw = roll < 0.04 ? ' t1' : roll < 0.08 ? ' t2' : roll < 0.11 ? ' t3' : ''
          const tone = r() < 0.25 ? 'wb' : 'ww'

          windows.push(`<rect class="${tone}${tw}" x="${wx}" y="${wy}" width="8" height="10"/>`)
        }
      }
    }

    x += w + Math.round(r() * 6)
  }

  return `<g class="${l.cls}">${shapes.join('')}</g><g class="win">${windows.join('')}</g>`
}

function stars(): string {
  const r = rng(99)
  const out: string[] = []

  for (let i = 0; i < 90; i++) {
    const cx = Math.round(r() * W)
    const cy = Math.round(r() * 520)
    const rad = (0.6 + r() * 1.4).toFixed(1)
    const tw = i % 7 === 0 ? ' s1' : i % 11 === 0 ? ' s2' : ''

    out.push(`<circle class="star${tw}" cx="${cx}" cy="${cy}" r="${rad}"/>`)
  }

  return `<g class="stars">${out.join('')}</g>`
}

// Nashville's landmark "Batman" tower: a tall slab with twin spires and a
// curved face between them, a clock below the crown and stepped setbacks at its base.
function batman(cx: number): string {
  const half = 62
  const l = cx - half
  const rr = cx + half
  const bodyTop = 360
  const tip = 228
  const spireW = 20
  const shapes = [
    // Body and crown in one outline: left spire, curved face, right spire.
    `<path d="M${l} ${H}V${bodyTop}L${l + spireW / 2} ${tip}L${l + spireW} ${bodyTop - 20}` +
      `Q${cx} ${bodyTop + 50} ${rr - spireW} ${bodyTop - 20}L${rr - spireW / 2} ${tip}L${rr} ${bodyTop}V${H}Z"/>`,
    // Setbacks at the base.
    `<rect x="${l - 16}" y="560" width="${half * 2 + 32}" height="${H - 560}"/>`,
    `<rect x="${l - 32}" y="680" width="${half * 2 + 64}" height="${H - 680}"/>`,
  ]
  const r = rng(1994)
  const win: string[] = [
    `<circle class="clock" cx="${cx}" cy="${bodyTop + 42}" r="11"/>`,
    `<circle class="beacon" cx="${l + spireW / 2}" cy="${tip}" r="4"/>`,
    `<circle class="beacon" cx="${rr - spireW / 2}" cy="${tip}" r="4" style="animation-delay:-3s"/>`,
  ]

  for (let wy = bodyTop + 70; wy < H - 10; wy += 18) {
    const inset = wy >= 680 ? -26 : wy >= 560 ? -10 : 8
    for (let wx = l + inset; wx + 7 <= rr - inset; wx += 13) {
      const roll = r()
      if (roll > 0.38) {
        continue
      }
      const tw = roll < 0.04 ? ' t2' : roll < 0.07 ? ' t3' : ''
      win.push(`<rect class="${r() < 0.3 ? 'wb' : 'ww'}${tw}" x="${wx}" y="${wy}" width="7" height="10"/>`)
    }
  }

  return `<g class="icon">${shapes.join('')}</g><g class="win">${win.join('')}</g>`
}

const CLOUD ='M0 40C0 22 18 12 34 18C40 4 62 0 76 10C88 0 112 4 116 22C132 20 146 30 146 42Z'

const STYLE = `
.sky0{stop-color:#cfe0f1}.sky1{stop-color:#e4ecf4}.sky2{stop-color:#f4f0eb}
.far{fill:#c3d3e6}.mid{fill:#8fadd0}.near{fill:#55789f}.icon{fill:#3f5f8a}.clock{fill:#f4f0eb;opacity:.9}
.haze0{stop-color:#f4f0eb;stop-opacity:0}.haze1{stop-color:#f4f0eb;stop-opacity:.55}
.win{opacity:.45}.ww{fill:#e4ecf4}.wb{fill:#cfe0f1}
.beacon{fill:#c2392d;opacity:.8;animation:pulse 6s ease-in-out infinite}
.stars{opacity:0}
.sun{fill:#f6e3b4;opacity:.9}.moon{opacity:0}
.cloud{fill:#ffffff;opacity:.75}
.c1{animation:drift 140s linear infinite}
.c2{animation:drift 190s linear infinite;animation-delay:-80s}
.c3{animation:drift 240s linear infinite;animation-delay:-150s}
.mark{fill:none;stroke-width:10;stroke-linejoin:round;opacity:.16}
.m1{stroke:#1e3a5f}.m2{stroke:#6fa8dc}
@keyframes drift{from{transform:translateX(-260px)}to{transform:translateX(1860px)}}
@keyframes pulse{0%,100%{opacity:.85}50%{opacity:.25}}
@keyframes fade{0%,100%{opacity:1}50%{opacity:.15}}
@keyframes glow{0%,100%{opacity:.9}50%{opacity:.35}}
@media (prefers-color-scheme: dark){
.sky0{stop-color:#060d19}.sky1{stop-color:#0a1628}.sky2{stop-color:#152c4a}
.far{fill:#13284a}.mid{fill:#0f2038}.near{fill:#0a1424}.icon{fill:#10223b;stroke:#6fa8dc;stroke-opacity:.45;stroke-width:2;stroke-linejoin:round}.clock{fill:#f2c66d;opacity:.9}
.haze0{stop-color:#1e3a5f;stop-opacity:0}.haze1{stop-color:#1e3a5f;stop-opacity:.35}
.win{opacity:1}.ww{fill:#f2c66d;opacity:.85}.wb{fill:#6fa8dc;opacity:.75}
.t1{animation:fade 11s ease-in-out infinite}
.t2{animation:fade 17s ease-in-out infinite;animation-delay:-6s}
.t3{animation:fade 23s ease-in-out infinite;animation-delay:-13s}
.stars{opacity:1}.star{fill:#e4e9f1;opacity:.8}
.s1{animation:glow 9s ease-in-out infinite}.s2{animation:glow 13s ease-in-out infinite;animation-delay:-5s}
.sun{opacity:0}.moon{opacity:1;fill:#e4e9f1}
.cloud{fill:#1e3a5f;opacity:.35}
.mark{opacity:.22}.m1{stroke:#2b6cb0}.m2{stroke:#6fa8dc}
}
`

// An original hexagon-and-shield mark in the brand's two blues, pinned to the top right.
const MARK = `<svg x="0" y="0" width="${W}" height="${H}" viewBox="0 0 520 390" preserveAspectRatio="xMaxYMin meet">
<g transform="translate(430 90)">
<path class="mark m1" d="M0 -52L45 -26L45 26L0 52L-45 26L-45 -26Z"/>
<path class="mark m2" d="M0 -32L28 -16L28 16L0 32L-28 16L-28 -16Z"/>
</g></svg>`

export const SKYLINE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<style>${STYLE}</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sky0"/><stop offset=".6" class="sky1"/><stop offset="1" class="sky2"/></linearGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="haze0"/><stop offset="1" class="haze1"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${stars()}
<circle class="sun" cx="240" cy="190" r="70"/>
<path class="moon" d="M260 130A62 62 0 1 0 300 240A50 50 0 1 1 260 130Z"/>
<g class="cloud c1"><path transform="translate(0 120) scale(1.4)" d="${CLOUD}"/></g>
<g class="cloud c2"><path transform="translate(0 220)" d="${CLOUD}"/></g>
<g class="cloud c3"><path transform="translate(0 60) scale(1.1)" d="${CLOUD}"/></g>
${MARK}
${layer(FAR)}
<rect y="520" width="${W}" height="380" fill="url(#haze)"/>
${layer(MID)}
${batman(1150)}
${layer(NEAR)}
</svg>`
