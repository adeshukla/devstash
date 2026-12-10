// components/extensions/scenePlayer.js
// The animated "video" of each extension: real DOM, one Web Animation per
// element, one clock. Drawn illustrations, not screen recordings. Command and
// preset names come from the extensions' own manifests and READMEs.
// Plain JS on purpose: it is imperative DOM authoring with static strings only.
const W = 960
const H = 600

/**
 * @param {HTMLElement} host empty element to draw into
 * @param {{slug: string, name: string, tagline: string, itemName: string, flavour: string}} ext
 * @returns {() => void} call to remove the player
 */
export function mountScene(host, ext) {
  const slug = ext.slug
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
  host.innerHTML =
    '<div class="pv"><div class="stage" role="img" aria-label="Animation of what Stackfizz ' +
    ext.name +
    ' does"></div></div>' +
    '<div class="ctl"><button type="button" class="pp"></button><input type="range" min="0" step="10" aria-label="Scrub the animation"><div class="steps"></div></div>'
  const pv = host.querySelector('.pv'),
    stage = host.querySelector('.stage')
  const tracks = new Map()
  const small = pv.clientWidth < 560 // ponytail: decided at mount; a live resize needs a re-open
  const VW = small ? 600 : W
  if (small) {
    host.classList.add('small')
    stage.style.width = VW + 'px'
  }
  const say = host.insertBefore(
    Object.assign(document.createElement('p'), { className: 'say' }),
    pv.nextSibling
  )
  const cam = document.createElement('div')
  cam.className = 'cam'
  stage.appendChild(cam)
  let lead = 1400 // every scene starts after its title card

  // ── authoring helpers ────────────────────────────────────────────────
  const el = (cls, x, y, w, h, html = '', parent = cam) => {
    const d = document.createElement('div')
    d.className = cls
    d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;${h ? `height:${h}px` : ''}`
    d.innerHTML = html
    parent.appendChild(d)
    return d
  }
  // to(): from time t, move element to `props` over `dur`. Call in time order per element.
  const to = (node, t, props, dur = 400) => {
    t += lead
    let k = tracks.get(node)
    if (!k) tracks.set(node, (k = { cur: {}, f: [] }))
    const from = {}
    for (const p in props)
      from[p] = k.cur[p] ?? { opacity: 1, transform: 'none' }[p] ?? getComputedStyle(node)[p]
    k.f.push([t, { ...k.cur, ...from }])
    Object.assign(k.cur, from, props)
    k.f.push([t + dur, { ...k.cur }])
  }
  const hide = (node, props = { opacity: 0 }) => {
    tracks.set(node, { cur: { ...props }, f: [[0, { ...props }]] })
    return node
  }
  const pop = (node, t) => {
    if (!tracks.has(node)) hide(node, { opacity: 0, transform: 'translateY(14px) scale(.94)' })
    to(node, t, { opacity: 1, transform: 'translateY(0px) scale(1)' }, 450)
  }
  const gone = (node, t) =>
    to(node, t, { opacity: 0, transform: 'translateY(-8px) scale(.97)' }, 300)
  const type = (node, text, t, cps = 28) => {
    ;[...text].forEach((c, i) => {
      const s = document.createElement('span')
      s.textContent = c
      node.appendChild(s)
      to(hide(s), t + (i * 1000) / cps, { opacity: 1 }, 1)
    })
    return t + (text.length * 1000) / cps
  }

  // ── editor chrome ────────────────────────────────────────────────────
  const editor = (file, files, lines, light) => {
    const win = el('code' + (light ? ' light' : ''), 0, 0, W, H)
    el('tbar', 0, 0, W, 34, '<i></i><i></i><i></i><span>my-shop — Visual Studio Code</span>', win)
    el('abar', 0, 34, 48, 540, '<b></b><b></b><b></b><b></b>', win)
    el(
      'side',
      48,
      34,
      170,
      540,
      '<small>EXPLORER</small>' +
        files.map((f) => `<p class="${f === file ? 'on' : ''}">${f}</p>`).join(''),
      win
    )
    el('tabs', 218, 34, W - 218, 34, `<span>${file}</span>`, win)
    const body = el('src', 218, 68, W - 218, 506, '', win)
    lines.forEach((l, i) => el('ln', 0, 12 + i * 26, W - 218, 26, `<em>${i + 1}</em>${l}`, body))
    el('sbar', 0, 574, W, 26, '<span>⎇ main</span><span>UTF-8</span>', win)
    return { win, body }
  }
  const palette = (text, t) => {
    keys(Math.max(t - 250, -200), ['Ctrl', 'Shift', 'P'])
    const p = el('pal', 250, 40, 460, 0, '<div class="in">&gt; </div><div class="hit"></div>')
    pop(p, t)
    const end = type(p.querySelector('.in'), text, t + 350)
    const hit = p.querySelector('.hit')
    hit.textContent = 'Stackfizz: ' + text
    to(hide(hit), end, { opacity: 1 }, 150)
    gone(p, end + 700)
    return end + 700
  }
  const draw = (path, t, dur = 500) => {
    hide(path, { strokeDashoffset: '1' })
    to(path, t, { strokeDashoffset: '0' }, dur)
  }
  const OK =
    '<svg class="ok" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" pathLength="1"/><path d="M7 12.5l3.2 3.2L17 9" pathLength="1"/></svg>'
  const toast = (html, t, until) => {
    const n = el('toast', VW - 370, 58, 350, 0, OK + html, stage)
    pop(n, t)
    n.querySelectorAll('.ok *').forEach((p, i) => draw(p, t + 150 + i * 200))
    if (until) gone(n, until)
  }
  const keys = (t, list) => {
    const n = el('keys', 20, 512, 300, 0, list.map((x) => '<kbd>' + x + '</kbd>').join(''), stage)
    pop(n, t)
    ;[...n.children].forEach((c, i) => {
      hide(c, { transform: 'translateY(0px)' })
      to(c, t + 250 + i * 90, { transform: 'translateY(5px)' }, 90)
      to(c, t + 520 + i * 90, { transform: 'translateY(0px)' }, 120)
    })
    gone(n, t + 1300)
  }
  const svg = (x, y, w, h, inner) =>
    el(
      'fx',
      x,
      y,
      w,
      h,
      '<svg viewBox="0 0 ' +
        w +
        ' ' +
        h +
        '" width="' +
        w +
        '" height="' +
        h +
        '">' +
        inner +
        '</svg>'
    )
  const browser = (url, inner, x, y, w, h, t) => {
    const b = el(
      'web',
      x,
      y,
      w,
      h,
      `<div class="url"><i></i><i></i><i></i><span>${url}</span></div><div class="page">${inner}</div>`
    )
    pop(b, t)
    return b
  }
  let cursor
  const point = (x, y, t, click) => {
    if (!cursor) {
      cursor = el(
        'cur',
        0,
        0,
        22,
        0,
        '<svg viewBox="0 0 12 18" width="20"><path d="M1 1v14l4-3.5 2.5 5.5 2.4-1L7.4 11H11z" fill="#fff" stroke="#000"/></svg>'
      )
      hide(cursor, { transform: 'translate(520px,420px)' })
    }
    to(cursor, t, { transform: `translate(${x}px,${y}px)` }, 550)
    if (click) {
      const r = el('clickring', x - 16, y - 16, 32, 32)
      hide(r, { opacity: 0, transform: 'scale(.2)' })
      to(r, t + 560, { opacity: 1, transform: 'scale(.6)' }, 60)
      to(r, t + 620, { opacity: 0, transform: 'scale(1.5)' }, 350)
    }
  }

  const k = (s) => `<u class="k">${s}</u>`,
    s = (x) => `<u class="s">${x}</u>`,
    v = (x) => `<u class="v">${x}</u>`

  // ── the five scenes. Command names come from each extension's manifest ─
  const SCENES = {
    'php-server'() {
      const files = ['index.php', 'cart.php', 'style.css', 'composer.json']
      editor('index.php', files, [
        k('&lt;?php'),
        `  ${v('$day')} = ${k('date')}(${s("'l'")});`,
        k('?&gt;'),
        `&lt;h1&gt;${s('My Shop')}&lt;/h1&gt;`,
        `&lt;p&gt;Happy &lt;?= ${v('$day')} ?&gt;&lt;/p&gt;`,
      ])
      palette('Start PHP Site', 600)
      toast('<b>PHP 8.5 and web server ready</b><div class="bar"><i></i></div>', 2300, 4300)
      const fill = stage.querySelector('.toast .bar i')
      hide(fill, { transform: 'scaleX(0)' })
      to(fill, 2500, { transform: 'scaleX(1)' }, 1300)
      browser(
        'http://my-shop.localhost:8080',
        '<h4>My Shop</h4><div class="swap"><p class="a">Happy Friday</p><p class="b">Happy Friday. Free delivery today.</p></div><div class="cards"><i></i><i></i><i></i></div>',
        520,
        110,
        420,
        360,
        4400
      )
      ;[...stage.querySelectorAll('.cards i')].forEach((c, i) => pop(c, 4800 + i * 150))
      point(880, 420, 5600, true)
      const add = el('ln add', 226, 80 + 5 * 26, 300, 26, '<em>6</em>')
      to(hide(add), 6100, { opacity: 1 }, 100)
      type(add, '<p>Free delivery today.</p>', 6300)
      keys(7000, ['Ctrl', 'S'])
      toast('<b>Page reloaded</b>', 7500)
      to(stage.querySelector('.swap .a'), 7600, { opacity: 0 }, 200)
      to(hide(stage.querySelector('.swap .b')), 7700, { opacity: 1 }, 300)
      return {
        d: 10000,
        steps: [
          ['Run the command', 0],
          ['Site opens', 4400],
          ['Save, it reloads', 6000],
        ],
      }
    },
    databases() {
      const e = editor(
        '.env',
        ['index.php', '.env', 'schema.sql'],
        [`APP_NAME=${s('my-shop')}`, `APP_ENV=${s('local')}`]
      )
      palette('Start Database Server', 500)
      const srv = el('chip', 232, 534, 300, 0, '<i class="dot"></i> MySQL running · local only')
      pop(srv, 2200)
      const db = svg(
        660,
        120,
        150,
        190,
        [0, 1, 2]
          .map(
            (i) =>
              '<g><path d="M20 ' +
              (118 - i * 40) +
              'v26c0 24 110 24 110 0v-26" fill="#4c2f73" stroke="#e9d5ff" stroke-width="3"/><ellipse cx="75" cy="' +
              (118 - i * 40) +
              '" rx="55" ry="16" fill="#6b46a8" stroke="#e9d5ff" stroke-width="3"/></g>'
          )
          .join('')
      )
      ;[...db.querySelectorAll('g')].forEach((g, i) => {
        hide(g, { opacity: 0, transform: 'translateY(-70px)' })
        to(g, 1500 + i * 220, { opacity: 1, transform: 'translateY(0px)' }, 330)
      })
      gone(db, 2900)
      palette('Fill In App Config', 2800)
      const diff = el(
        'diff',
        250,
        150,
        520,
        0,
        '<h5>Change to .env — review first</h5>' +
          [
            'DB_HOST=127.0.0.1',
            'DB_DATABASE=my_shop',
            'DB_USERNAME=my_shop',
            'DB_PASSWORD=••••••••',
          ]
            .map((x) => `<p>+ ${x}</p>`)
            .join('') +
          '<div class="go"><span>Cancel</span><span class="ok">Apply change</span></div>'
      )
      pop(diff, 4300)
      ;[...diff.querySelectorAll('p')].forEach((p, i) => {
        hide(p, { opacity: 0, transform: 'translateX(-14px)' })
        to(p, 4600 + i * 160, { opacity: 1, transform: 'translateX(0px)' }, 260)
      })
      point(700, 358, 5600, true)
      gone(diff, 6400)
      ;[
        'DB_HOST=127.0.0.1',
        'DB_DATABASE=my_shop',
        'DB_USERNAME=my_shop',
        'DB_PASSWORD=••••••••',
      ].forEach((x, i) => {
        const l = el('ln add', 0, 12 + (i + 2) * 26, 520, 26, `<em>${i + 3}</em>${x}`, e.body)
        hide(l, { opacity: 0, transform: 'translateX(24px)' })
        to(l, 6600 + i * 130, { opacity: 1, transform: 'translateX(0px)' }, 300)
      })
      const grid = el(
        'dbgrid',
        470,
        290,
        460,
        0,
        '<h5>Database viewer · products</h5><table><tr><th>id</th><th>name</th><th>price</th></tr><tr><td>1</td><td>Mug</td><td>249</td></tr><tr><td>2</td><td>Notebook</td><td>99</td></tr><tr><td>3</td><td>Sticker pack</td><td>149</td></tr></table>'
      )
      pop(grid, 7800)
      ;[...grid.querySelectorAll('tr')].forEach((r, i) =>
        to(hide(r), 8100 + i * 200, { opacity: 1 }, 250)
      )
      return {
        d: 10500,
        steps: [
          ['Start MySQL', 0],
          ['Review the change', 4300],
          ['Browse your data', 7800],
        ],
      }
    },
    'live-server'() {
      editor(
        'index.html',
        ['index.html', 'style.css', 'app.js'],
        [
          `&lt;${k('main')}&gt;`,
          `  &lt;${k('h1')}&gt;Summer sale&lt;/${k('h1')}&gt;`,
          `  &lt;${k('button')}&gt;Shop now&lt;/${k('button')}&gt;`,
          `&lt;/${k('main')}&gt;`,
        ]
      )
      palette('Start Live Server', 500)
      const page = '<h4>Summer sale</h4><span class="cta a">Shop now</span>'
      browser('127.0.0.1 · live', page, 580, 90, 360, 320, 2200)
      const css = el('ln add', 226, 80 + 5 * 26, 300, 26, '<em>6</em>')
      to(hide(css), 3300, { opacity: 1 }, 100)
      type(css, 'button { background: #17594b }', 3500, 34)
      keys(4250, ['Ctrl', 'S'])
      toast('<b>Saved, reloaded instantly</b>', 4700, 5900)
      to(
        stage.querySelector('.web .cta'),
        4750,
        { backgroundColor: '#17594b', transform: 'scale(1.12)' },
        250
      )
      to(stage.querySelector('.web .cta'), 5000, { transform: 'scale(1)' }, 200)
      palette('Toggle Phone Preview', 5200)
      let cells = ''
      for (let i = 0; i < 121; i++) {
        const x = i % 11,
          y = (i / 11) | 0,
          f = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7)
        cells += `<i class="${f || (x * 7 + y * 5 + x * y) % 3 === 0 ? 'on' : ''}"></i>`
      }
      const qr = el(
        'qr',
        300,
        290,
        190,
        0,
        `<div class="cells">${cells}</div><p>Scan on the same Wi-Fi</p>`
      )
      pop(qr, 6900)
      ;[...qr.querySelectorAll('.cells i')].forEach((c, i) =>
        to(hide(c), 7000 + (i % 11) * 25 + ((i / 11) | 0) * 25, { opacity: 1 }, 120)
      )
      const phone = el(
        'phone',
        740,
        190,
        170,
        340,
        `<div class="scr"><h4>Summer sale</h4><span class="cta" style="background:#17594b">Shop now</span></div>`
      )
      hide(phone, { opacity: 0, transform: 'translate(260px,60px) rotate(14deg)' })
      to(phone, 7900, { opacity: 1, transform: 'translate(0px,0px) rotate(-4deg)' }, 800)
      const beam = svg(
        480,
        280,
        290,
        160,
        '<path d="M10 110C90 10 190 10 280 90" pathLength="1" fill="none" stroke="#4ade80" stroke-width="4" stroke-linecap="round"/><circle r="8" fill="#4ade80"/>'
      )
      draw(beam.querySelector('path'), 8700, 500)
      const dot = beam.querySelector('circle')
      dot.style.offsetPath = "path('M10 110C90 10 190 10 280 90')"
      hide(dot, { offsetDistance: '0%', opacity: 0 })
      to(dot, 8700, { opacity: 1 }, 50)
      to(dot, 8800, { offsetDistance: '100%' }, 700)
      gone(beam, 9700)
      to(hide(phone.querySelector('.scr')), 9000, { opacity: 1 }, 400)
      return {
        d: 11000,
        steps: [
          ['Go live', 0],
          ['Save and see it', 3300],
          ['Open on your phone', 6900],
        ],
      }
    },
    'minify-format'() {
      const e = editor('app.js', ['app.js', 'style.css', 'index.html'], [])
      const messy = [
        'function total(items){let sum=0;',
        '      for(const i of items){sum+=i.price*i.qty}',
        'return   sum}',
        '  const cart=[{price:249,qty:2},',
        '{price:99,qty:1}]',
      ]
      const clean = [
        `${k('function')} total(items) {`,
        `  ${k('let')} sum = 0;`,
        `  ${k('for')} (${k('const')} i of items) {`,
        '    sum += i.price * i.qty;',
        '  }',
        `  ${k('return')} sum;`,
        '}',
      ]
      const m = messy.map((x, i) =>
        el('ln', 0, 12 + i * 26, 700, 26, `<em>${i + 1}</em>${x}`, e.body)
      )
      point(560, 130, 300, true)
      palette('Format Document', 1200)
      m.forEach((l, i) => to(l, 2900 + i * 60, { opacity: 0, transform: 'translateX(-40px)' }, 300))
      const c = clean.map((x, i) => {
        const l = el('ln', 0, 12 + i * 26, 700, 26, `<em>${i + 1}</em>${x}`, e.body)
        hide(l, { opacity: 0, transform: 'translateX(60px)' })
        to(l, 3300 + i * 100, { opacity: 1, transform: 'translateX(0px)' }, 380)
        return l
      })
      palette('Minify to .min Copy', 5000)
      c.forEach((l, i) =>
        to(l, 6700, { transform: `translateY(${-i * 26}px)`, opacity: 0.15 }, 600)
      )
      const arrows = svg(
        240,
        120,
        700,
        90,
        '<g class="l"><path d="M10 15l35 30-35 30" /></g><g class="r"><path d="M690 15l-35 30 35 30"/></g>'
      )
      const L = arrows.querySelector('.l'),
        R = arrows.querySelector('.r')
      hide(arrows)
      to(arrows, 6400, { opacity: 1 }, 200)
      to(L, 6600, { transform: 'translateX(250px)' }, 650)
      to(R, 6600, { transform: 'translateX(-250px)' }, 650)
      to(arrows, 7400, { opacity: 0 }, 200)
      const one = el(
        'ln add',
        0,
        12,
        740,
        26,
        '<em>1</em>function total(t){let e=0;for(const o of t)e+=o.price*o.qty;return e}',
        e.body
      )
      to(hide(one), 7200, { opacity: 1 }, 300)
      const f = el('newfile', 60, 150, 150, 26, '✦ app.min.js')
      hide(f, { opacity: 0, transform: 'translate(200px,-60px) scale(1.6)' })
      to(f, 7500, { opacity: 1, transform: 'translate(0px,0px) scale(1)' }, 700)
      toast('<b>app.min.js created. app.js untouched.</b>', 8200)
      return {
        d: 10200,
        steps: [
          ['Messy file', 0],
          ['Format', 2900],
          ['Minify to a copy', 6700],
        ],
      }
    },
    theme() {
      const code = [
        `${k('const')} cart = ${k('useCart')}()`,
        '',
        `${k('export function')} Total() {`,
        `  ${k('const')} sum = cart.reduce(add, ${v('0')})`,
        `  ${k('return')} &lt;b&gt;${s("'₹'")}{sum}&lt;/b&gt;`,
        '}',
      ]
      const files = ['Total.tsx', 'Cart.tsx', 'styles.css']
      const make = (cls) => {
        const w = editor('Total.tsx', files, code).win
        w.classList.add(cls)
        return w
      }
      make('t1')
      const layers = ['t2', 't3', 't4'].map(make)
      palette('Customize Theme', 400)
      const pick = el(
        'picker',
        660,
        90,
        270,
        0,
        '<h5>13 presets, Night &amp; Day</h5>' +
          ['t1', 't2', 't3', 't4']
            .map(
              (t, i) =>
                `<div class="opt ${t}"><i></i><i></i><i></i><span>${['Polar (default)', 'Neon Night', 'Retro Dusk', 'Meadow Day'][i]}</span></div>`
            )
            .join('')
      )
      pop(pick, 2000)
      ;[
        [1, 2900],
        [2, 4700],
        [3, 6500],
      ].forEach(([n, t]) => {
        point(800, 130 + n * 46, t, true)
        const w = layers[n - 1]
        hide(w, { clipPath: 'circle(0px at 800px 150px)' })
        to(w, t + 600, { clipPath: 'circle(1200px at 800px 150px)' }, 900)
      })
      return {
        d: 9000,
        steps: [
          ['Open the panel', 0],
          ['Neon Night', 2900],
          ['Retro Dusk', 4700],
          ['Meadow Day', 6500],
        ],
      }
    },
  }

  const scene = SCENES[slug]()
  // [time, focusX, focusY, zoom]
  const CAM = {
    'php-server': [
      [200, 480, 130, 1.45],
      [2000, 480, 300, 1],
      [4500, 720, 300, 1.35],
      [5900, 420, 210, 1.4],
      [7400, 720, 270, 1.12],
      [9000, 480, 300, 1],
    ],
    databases: [
      [200, 480, 130, 1.45],
      [1500, 700, 220, 1.3],
      [2700, 480, 130, 1.45],
      [4400, 510, 270, 1.35],
      [6500, 420, 170, 1.35],
      [7800, 690, 390, 1.35],
      [9600, 480, 300, 1],
    ],
    'live-server': [
      [200, 480, 130, 1.45],
      [2300, 740, 260, 1.3],
      [3300, 420, 230, 1.4],
      [4700, 740, 240, 1.35],
      [5300, 480, 130, 1.45],
      [7000, 480, 300, 1],
      [8900, 650, 330, 1.12],
    ],
    'minify-format': [
      [100, 430, 150, 1.4],
      [1300, 480, 130, 1.4],
      [2900, 420, 170, 1.4],
      [5100, 480, 130, 1.4],
      [6500, 540, 140, 1.3],
      [8200, 480, 300, 1],
    ],
    theme: [
      [200, 480, 130, 1.4],
      [1900, 620, 230, 1.15],
      [8000, 480, 300, 1],
    ],
  }
  const clamp = (v, min) => Math.max(min, Math.min(0, v))
  hide(cam, { transform: 'translate(' + (small ? -180 : 0) + 'px,0px) scale(1)' })
  // where wide shots look when only 600 of the 960 units fit
  const NARROW = {
    'php-server': { 2000: 520, 7400: 720, 9000: 700 },
    databases: { 9600: 690 },
    'live-server': { 7000: 610, 8900: 640 },
    'minify-format': { 8200: 420 },
    theme: { 1900: 660, 8000: 640 },
  }
  for (const [t, wideX, y, z] of CAM[slug]) {
    const x = (small && NARROW[slug][t]) || wideX

    to(
      cam,
      t,
      {
        transform:
          'translate(' +
          clamp(VW / 2 - x * z, VW - W * z) +
          'px,' +
          clamp(H / 2 - y * z, H - H * z) +
          'px) scale(' +
          z +
          ')',
      },
      700
    )
  }

  const SAY = {
    'php-server': [
      'One command starts your site',
      'It opens at its own .localhost address',
      'Save a file and the page reloads',
    ],
    databases: [
      'A local MySQL server, no installer',
      'You see every change before it is written',
      'Browse the data inside the editor',
    ],
    'live-server': [
      'Go live from the command palette',
      'Every save shows up instantly',
      'Scan once and test on your phone',
    ],
    'minify-format': [
      'Start with any messy file',
      'Format it in one command',
      'Minify to a copy, the original stays',
    ],
    theme: ['Open the theme panel', 'Neon Night', 'Retro Dusk', 'Meadow, for daylight'],
  }
  SAY[slug].forEach((line, i) => {
    const c = el('cap', 0, 520, VW, 0, '<span><b>' + (i + 1) + '</b>' + line + '</span>', stage)
    const at = scene.steps[i][1]
    pop(c, at + 150)
    gone(c, (scene.steps[i + 1]?.[1] ?? scene.d) - 250)
  })

  lead = 0
  const D = scene.d + 1400 + 2600
  const bubbles =
    '<svg class="fizz" viewBox="0 0 960 600">' +
    Array.from(
      { length: 22 },
      (_, i) =>
        '<circle cx="' +
        (((i * 137) % 940) + 10) +
        '" cy="620" r="' +
        (4 + ((i * 7) % 13)) +
        '" style="animation-delay:-' +
        (i * 0.37).toFixed(2) +
        's"/>'
    ).join('') +
    '</svg>'
  const card = (inner) => {
    const c = el('card', 0, 0, VW, H, bubbles + '<div class="mid">' + inner + '</div>', stage)
    c.style.background = ext.flavour
    return c
  }
  const head =
    '<img src="/images/extensions/' +
    slug +
    '.png" width="120" height="120" alt=""><h3>Stackfizz ' +
    ext.name +
    '</h3>'
  const intro = card(head + '<p>' + ext.tagline + '</p>')
  hide(intro, { clipPath: 'circle(760px at ' + VW / 2 + 'px 300px)' })
  to(intro, 1250, { clipPath: 'circle(0px at ' + VW / 2 + 'px 300px)' }, 550)
  ;[...intro.querySelector('.mid').children].forEach((n, i) => {
    hide(n, { opacity: 0.001, transform: 'translateY(18px) scale(.9)' })
    to(n, i * 140, { opacity: 1, transform: 'translateY(0px) scale(1)' }, 350)
  })
  const outro = card(
    head +
      '<p class="cmd">ext install ' +
      ext.itemName +
      '</p><p>VS Code Marketplace and Open VSX</p>'
  )
  hide(outro, { clipPath: 'circle(0px at ' + VW / 2 + 'px 300px)' })
  to(outro, D - 2500, { clipPath: 'circle(760px at ' + VW / 2 + 'px 300px)' }, 600)
  scene.steps = scene.steps.map(([l, at], i) => [l, i ? at + 1400 : 0])
  scene.d = D
  const anims = []
  for (const [node, { f }] of tracks) {
    const frames = []
    let last = 0
    if (f[0][0] > 0) frames.push({ ...f[0][1], offset: 0 })
    for (const [t, p] of f) {
      last = Math.max(last, Math.min(t / D, 1))
      frames.push({ ...p, offset: last })
    }
    if (last < 1) frames.push({ ...f[f.length - 1][1], offset: 1 })
    const a = node.animate(frames, { duration: D, fill: 'both', easing: 'linear' })
    a.pause()
    anims.push(a)
  }

  // ── controls ─────────────────────────────────────────────────────────
  const range = host.querySelector('input'),
    pp = host.querySelector('.pp'),
    steps = host.querySelector('.steps')
  range.max = scene.d
  let t = RM ? scene.d - 2700 : 0,
    playing = !RM,
    prev,
    seen = true
  const paint = () => {
    anims.forEach((a) => (a.currentTime = t))
    range.value = t
    const now_ = scene.steps.reduce((n, [, at], i) => (t >= at ? i : n), 0)
    if (say.textContent !== SAY[slug][now_]) say.textContent = SAY[slug][now_]
    scene.steps.forEach(([, at], i) =>
      steps.children[i].setAttribute(
        'aria-current',
        t >= at && !(scene.steps[i + 1] && t >= scene.steps[i + 1][1])
      )
    )
  }
  const setPlaying = (x) => {
    playing = x
    pp.textContent = x ? '❚❚' : '▶'
    pp.setAttribute('aria-label', x ? 'Pause' : 'Play')
  }
  scene.steps.forEach(([label, at], i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = `${i + 1}  ${label}`
    b.onclick = () => {
      t = at
      setPlaying(!RM)
      if (RM) t = (scene.steps[i + 1]?.[1] ?? scene.d) - 1
      paint()
    }
    steps.appendChild(b)
  })
  pp.onclick = () => setPlaying(!playing)
  range.oninput = () => {
    setPlaying(false)
    t = +range.value
    paint()
  }
  pv.onclick = () => setPlaying(!playing)
  const fit = () => (stage.style.transform = `scale(${pv.clientWidth / VW})`)
  const resize = new ResizeObserver(fit)
  resize.observe(pv)
  const visible = new IntersectionObserver(([x]) => (seen = x.isIntersecting))
  visible.observe(pv)
  setPlaying(playing)
  fit()
  paint()
  let frame = requestAnimationFrame(function step(now) {
    if (playing && seen && prev) {
      t = (t + now - prev) % scene.d
      paint()
    }
    prev = now
    frame = requestAnimationFrame(step)
  })

  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    visible.disconnect()
    anims.forEach((a) => a.cancel())
    host.classList.remove('small')
    host.innerHTML = ''
  }
}
