// The 3D stage behind the About page "Tech I use" section.
//
// Loaded on demand (dynamic import from components/sections/TechStack.tsx once
// the section scrolls near the viewport), so three.js never touches the initial
// bundle. Named imports only, so the bundler can drop what is unused.
//
// What it draws: a ring of flat skill tiles around a faceted gem, with stars
// streaking past behind everything. The ring spins (drag, joystick, arrow
// keys) and tilts up and down. It is decorative: every skill is also a real
// button in the list under it, which is the accessible version of this.
import {
  AdditiveBlending,
  NormalBlending,
  AmbientLight,
  Box3,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Raycaster,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  Shape,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'

export interface TechSceneOptions {
  /** Element the canvas is added to; the scene fits its size. */
  host: HTMLElement
  /** One standalone SVG string per tile, in order. */
  marks: string[]
  reducedMotion: boolean
  /** Light page theme: pale environment, darker gem, stars drawn as ink instead of light. */
  light: boolean
  /** Read every frame, so React state never has to be pushed in. */
  getPinned: () => ReadonlySet<number>
  getHover: () => number | null
  onHover: (index: number | null) => void
  onToggle: (index: number) => void
}

export interface TechSceneHandle {
  /** Joystick position, each axis -1..1. Held until set again. */
  setInput: (x: number, y: number) => void
  /** One discrete step (arrow keys): x spins, y tilts. */
  nudge: (x: number, y: number) => void
  /** Pause drawing while the section is off screen. */
  setActive: (active: boolean) => void
  /** Largest projected extent of the tiles over the whole tilt and spin range,
   *  in normalised device coordinates. Used to check nothing leaves the box. */
  measure: () => { minX: number; maxX: number; minY: number; maxY: number }
  dispose: () => void
}

const RAD = 3.5
const TILE = 0.95
const DEPTH = 0.02
const TILT_MIN = -0.75
const TILT_MAX = 0.85
const BASE_TILT = 0.42

function roundedSquare(r: number): Shape {
  const s = new Shape()
  const a = -0.5
  const b = 0.5
  s.moveTo(a + r, a)
  s.lineTo(b - r, a)
  s.absarc(b - r, a + r, r, -Math.PI / 2, 0, false)
  s.lineTo(b, b - r)
  s.absarc(b - r, b - r, r, 0, Math.PI / 2, false)
  s.lineTo(a + r, b)
  s.absarc(a + r, b - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(a, a + r)
  s.absarc(a + r, a + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

function cssColor(host: HTMLElement, name: string, fallback: string): string {
  const v = getComputedStyle(host).getPropertyValue(name).trim()
  return v || fallback
}

function paintTile(mark: string, fill: string, stroke: string): Promise<CanvasTexture> {
  return new Promise((resolve) => {
    const c = document.createElement('canvas')
    c.width = c.height = 192
    const x = c.getContext('2d')
    if (!x) return resolve(new CanvasTexture(c))
    x.fillStyle = fill
    x.beginPath()
    x.roundRect(4, 4, 184, 184, 40)
    x.fill()
    x.strokeStyle = stroke
    x.lineWidth = 4
    x.beginPath()
    x.roundRect(4, 4, 184, 184, 40)
    x.stroke()
    const finish = () => {
      const t = new CanvasTexture(c)
      t.colorSpace = SRGBColorSpace
      t.anisotropy = 4
      resolve(t)
    }
    const img = new Image()
    img.onload = () => {
      x.drawImage(img, 44, 44, 104, 104)
      finish()
    }
    img.onerror = finish
    img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(mark)
  })
}

/** Returns null when WebGL is unavailable, so the caller can show a static fallback. */
export function mountTechScene(opts: TechSceneOptions): TechSceneHandle | null {
  const { host, reducedMotion: rm } = opts
  const N = opts.marks.length

  const canvas = document.createElement('canvas')
  canvas.tabIndex = 0
  canvas.setAttribute('role', 'img')
  canvas.setAttribute(
    'aria-label',
    'Decorative ring of skill tiles around a gem. Use the skill list below to choose skills. Arrow keys move the ring.'
  )
  canvas.className = 'ts-canvas'

  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  host.prepend(canvas)

  const L = opts.light
  // Colours come from the page's design tokens, so the stage follows the theme.
  const surface = L ? '#ffffff' : cssColor(host, '--color-ds-surface2', '#161f2e')
  const border = L ? '#94a3b8' : cssColor(host, '--color-ds-border2', '#2a3649')
  const accent = new Color(cssColor(host, '--color-ds-accent', '#3b82f6'))
  const base = new Color(border)
  const bgCol = new Color(cssColor(host, '--color-ds-surface', L ? '#f1f5f9' : '#111827'))
  const blend = L ? NormalBlending : AdditiveBlending

  const scene = new Scene()
  const camera = new PerspectiveCamera(36, 1, 0.1, 90)
  camera.position.z = 11
  const ring = new Group()
  ring.position.y = 0.2
  ring.rotation.x = BASE_TILT
  scene.add(ring)
  const spin = new Group()
  ring.add(spin)

  scene.add(new AmbientLight(L ? 0xffffff : 0x6f86c8, L ? 1.1 : 0.7))
  const key = new DirectionalLight(L ? 0xffffff : 0xbcd0ff, L ? 2.2 : 2.6)
  key.position.set(3, 5, 6)
  scene.add(key)
  const back = new PointLight(0x8b5cf6, 40, 14)
  back.position.set(-3, -2, -3)
  scene.add(back)
  const fill = new PointLight(0x4d8bff, 25, 12)
  fill.position.set(3, -3, 3)
  scene.add(fill)

  // ── gem: stretched octahedron, glowing heart, edges, two gyro rings, halo ──
  const core = new Group()
  ring.add(core)
  const gemGeo = new OctahedronGeometry(0.85, 0)
  const gem = new Mesh(
    gemGeo,
    new MeshStandardMaterial({
      color: L ? 0x3b6fe0 : 0x2447a8,
      roughness: 0.15,
      metalness: 0.75,
      emissive: L ? 0x1d4ed8 : 0x1b3fa0,
      emissiveIntensity: L ? 0.25 : 0.45,
      flatShading: true,
    })
  )
  gem.scale.y = 1.4
  core.add(gem)
  const edgesGeo = new EdgesGeometry(gemGeo)
  const edges = new LineSegments(
    edgesGeo,
    new LineBasicMaterial({ color: L ? 0x1e3a8a : 0xc7d8ff, transparent: true, opacity: 0.85 })
  )
  edges.scale.y = 1.4
  core.add(edges)
  const heart = new Mesh(
    new OctahedronGeometry(0.42, 0),
    new MeshBasicMaterial({
      color: L ? 0x93b4ff : 0x9dbcff,
      transparent: true,
      opacity: 0.85,
      blending: blend,
      depthWrite: false,
    })
  )
  heart.scale.y = 1.4
  core.add(heart)
  const gyros: { orbit: Group; speed: number }[] = []
  const beadGeo = new SphereGeometry(0.055, 12, 12)
  ;[
    {
      r: 1.3,
      rx: 0.4,
      rz: 0,
      color: L ? 0x2563eb : 0x7fa8f8,
      bead: L ? 0x1e40af : 0xcfe0ff,
      speed: 1.3,
    },
    {
      r: 1.55,
      rx: -0.7,
      rz: 0.9,
      color: L ? 0x7c3aed : 0xa78bfa,
      bead: L ? 0x5b21b6 : 0xc4b5fd,
      speed: -0.9,
    },
  ].forEach((g) => {
    const holder = new Group()
    holder.rotation.set(g.rx, 0, g.rz)
    const band = new Mesh(
      new TorusGeometry(g.r, 0.011, 6, 120),
      new MeshBasicMaterial({ color: g.color, transparent: true, opacity: 0.7 })
    )
    band.rotation.x = Math.PI / 2
    const orbit = new Group()
    const bead = new Mesh(beadGeo, new MeshBasicMaterial({ color: g.bead }))
    bead.position.x = g.r
    orbit.add(bead)
    holder.add(band, orbit)
    core.add(holder)
    gyros.push({ orbit, speed: g.speed })
  })
  const haloCanvas = document.createElement('canvas')
  haloCanvas.width = haloCanvas.height = 128
  const hx = haloCanvas.getContext('2d')
  if (hx) {
    const gr = hx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gr.addColorStop(0, 'rgba(120,160,255,.9)')
    gr.addColorStop(0.35, 'rgba(70,110,230,.35)')
    gr.addColorStop(1, 'rgba(40,70,200,0)')
    hx.fillStyle = gr
    hx.fillRect(0, 0, 128, 128)
  }
  const haloTex = new CanvasTexture(haloCanvas)
  const halo = new Sprite(
    new SpriteMaterial({
      map: haloTex,
      transparent: true,
      opacity: L ? 0.3 : 0.55,
      blending: blend,
      depthWrite: false,
    })
  )
  halo.scale.setScalar(5)
  core.add(halo)
  const track = new Mesh(
    new TorusGeometry(RAD, 0.012, 6, 160),
    new MeshBasicMaterial({ color: base })
  )
  track.rotation.x = Math.PI / 2
  ring.add(track)

  // ── tiles ──
  const bodyGeo = new ExtrudeGeometry(roundedSquare(0.2), { depth: DEPTH, bevelEnabled: false })
  bodyGeo.translate(0, 0, -DEPTH / 2)
  const faceGeo = new PlaneGeometry(1, 1)
  interface Tile {
    group: Group
    inner: Group
    body: MeshBasicMaterial
    face: MeshBasicMaterial
  }
  const tiles: Tile[] = []
  const faceMeshes: Mesh[] = []
  const textures: CanvasTexture[] = []
  let disposed = false
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    const group = new Group()
    group.position.set(Math.cos(a) * RAD, 0, Math.sin(a) * RAD)
    const bodyMat = new MeshBasicMaterial({ color: base, transparent: true })
    // Hidden until its texture is painted: an untextured MeshBasicMaterial is solid white.
    const faceMat = new MeshBasicMaterial({ transparent: true, visible: false })
    const body = new Mesh(bodyGeo, bodyMat)
    const face = new Mesh(faceGeo, faceMat)
    face.position.z = DEPTH / 2 + 0.004
    face.userData.index = i
    const inner = new Group()
    inner.add(body, face)
    inner.scale.setScalar(TILE)
    group.add(inner)
    spin.add(group)
    tiles.push({ group, inner, body: bodyMat, face: faceMat })
    faceMeshes.push(face)
    paintTile(opts.marks[i], surface, border).then((t) => {
      if (disposed) return t.dispose()
      textures.push(t)
      faceMat.map = t
      faceMat.visible = true
      faceMat.needsUpdate = true
    })
  }

  // ── stars streaking toward the viewer, always drawn behind everything ──
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const NS = 340
  const ZFAR = -45
  const sx = new Float32Array(NS)
  const sy = new Float32Array(NS)
  const sz = new Float32Array(NS)
  const sm = new Float32Array(NS)
  const pos = new Float32Array(NS * 6)
  const col = new Float32Array(NS * 6)
  for (let i = 0; i < NS; i++) {
    sx[i] = (rnd() - 0.5) * 34
    sy[i] = (rnd() - 0.5) * 20
    sz[i] = ZFAR + rnd() * 60
    sm[i] = 0.5 + rnd() * 1.2
    const b = 0.35 + rnd() * 0.65
    col.set(
      L
        ? [bgCol.r, bgCol.g, bgCol.b, 0.1 + 0.15 * (1 - b), 0.25 + 0.15 * (1 - b), 0.7]
        : [0, 0, 0, 0.55 * b, 0.7 * b, b],
      i * 6
    )
  }
  const starGeo = new BufferGeometry()
  starGeo.setAttribute('position', new BufferAttribute(pos, 3))
  starGeo.setAttribute('color', new BufferAttribute(col, 3))
  const stars = new LineSegments(
    starGeo,
    new LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: blend,
      depthTest: false,
      depthWrite: false,
    })
  )
  stars.renderOrder = -10
  stars.frustumCulled = false
  scene.add(stars)

  // pulse rings sent out when the ring is moving fast
  const pulseGeo = new RingGeometry(0.985, 1, 96)
  const pulses = Array.from({ length: 4 }, () => {
    const mat = new MeshBasicMaterial({
      color: 0x4d8bff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: DoubleSide,
    })
    const mesh = new Mesh(pulseGeo, mat)
    mesh.rotation.x = Math.PI / 2
    ring.add(mesh)
    return { mesh, mat, t: -1 }
  })

  // ── sizing: fit the whole ring, at any tilt, inside the box ──
  function size() {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    const t = Math.tan((camera.fov * Math.PI) / 360)
    camera.aspect = w / h
    camera.position.z = Math.max(3.0 / t, 3.5 / (t * camera.aspect)) + 1.2
    renderer.setSize(w, h, false)
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(size)
  ro.observe(host)
  size()

  // ── input ──
  const clampTilt = (v: number) => Math.max(TILT_MIN, Math.min(TILT_MAX, v))
  const AUTO = rm ? 0 : 0.0035
  let vel = AUTO
  let tilt = BASE_TILT
  let dragging = false
  let lastX = 0
  let lastY = 0
  let moved = 0
  let hovered = -1
  let joyX = 0
  let joyY = 0
  let clock = 0
  let px = 0
  let py = 0
  let tpx = 0
  let tpy = 0
  let cool = 0
  let active = true
  const ray = new Raycaster()
  const ndc = new Vector2()
  const q = new Quaternion()
  const v = new Vector3()

  function pick(e: PointerEvent): number {
    const b = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(faceMeshes)
    return hit.length ? (hit[0].object.userData.index as number) : -1
  }
  function setHover(i: number) {
    if (i === hovered) return
    hovered = i
    canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'
    opts.onHover(i >= 0 ? i : null)
  }
  const onDown = (e: PointerEvent) => {
    dragging = true
    moved = 0
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
    canvas.classList.add('is-dragging')
  }
  const onMove = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect()
    tpx = ((e.clientX - b.left) / b.width) * 2 - 1
    tpy = ((e.clientY - b.top) / b.height) * 2 - 1
    if (dragging) {
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      moved += Math.abs(dx) + Math.abs(dy)
      vel = dx * 0.006
      spin.rotation.y += vel
      tilt = clampTilt(tilt + dy * 0.006)
      lastX = e.clientX
      lastY = e.clientY
    } else if (e.pointerType !== 'touch') {
      setHover(pick(e))
    }
  }
  const onUp = (e: PointerEvent) => {
    dragging = false
    canvas.classList.remove('is-dragging')
    if (moved < 6) {
      const i = pick(e)
      if (i >= 0) opts.onToggle(i)
    }
  }
  const onLeave = () => {
    if (!dragging) {
      setHover(-1)
      tpx = 0
      tpy = 0
    }
  }
  const onKey = (e: KeyboardEvent) => {
    const k = e.key
    if (k === 'ArrowLeft') nudge(-1, 0)
    else if (k === 'ArrowRight') nudge(1, 0)
    else if (k === 'ArrowUp') nudge(0, -1)
    else if (k === 'ArrowDown') nudge(0, 1)
    else return
    e.preventDefault()
  }
  function nudge(x: number, y: number) {
    if (x) vel = x * 0.05
    if (y) tilt = clampTilt(tilt + y * 0.15)
  }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('keydown', onKey)

  // ── frame loop ──
  let raf = 0
  function frame() {
    raf = requestAnimationFrame(frame)
    if (!active || document.hidden) return
    if (!rm) clock += 0.012
    px += (tpx - px) * 0.05
    py += (tpy - py) * 0.05
    const joy = Math.hypot(joyX, joyY) > 0.05
    if (!dragging) {
      spin.rotation.y += vel
      vel += ((joy ? joyX * 0.035 : AUTO) - vel) * 0.06
    }
    if (joy) tilt = clampTilt(tilt + joyY * 0.014)
    const sp = Math.abs(vel)

    // tilt, with the whole ring scaled down as it tips so it stays in the box
    ring.rotation.x += (tilt + py * 0.05 - ring.rotation.x) * 0.08
    ring.position.x += (px * 0.25 - ring.position.x) * 0.05
    const fit = 1 / (1 + 0.5 * Math.abs(Math.sin(ring.rotation.x)))
    ring.scale.setScalar(ring.scale.x + (fit - ring.scale.x) * 0.1)

    // gem
    gem.rotation.y -= 0.006 + sp * 1.1
    edges.rotation.y = gem.rotation.y
    heart.rotation.y = -gem.rotation.y * 1.6
    core.rotation.x = Math.sin(clock * 0.6) * 0.12
    ;(gem.material as MeshStandardMaterial).emissiveIntensity = 0.45 + Math.min(1, sp * 26)
    heart.material.opacity = 0.7 + Math.min(0.3, sp * 10)
    halo.material.opacity = 0.5 + Math.min(0.45, sp * 20)
    halo.scale.setScalar(5 + Math.min(1.6, sp * 40))
    gyros.forEach((g) => {
      g.orbit.rotation.y += (rm ? 0 : 0.012 * g.speed) + vel * g.speed * 0.8
    })

    // stars: flow toward you; faster and slanted with the spin
    const speed = rm ? 0 : 0.09 + sp * 9
    const len = 0.35 + sp * 14 + (rm ? 0.1 : 0.5)
    const side = -vel * 5 - px * 0.01
    for (let i = 0; i < NS; i++) {
      sz[i] += speed * sm[i]
      sx[i] += side * ((sz[i] - ZFAR) / 60)
      if (sz[i] > camera.position.z - 1.5 || Math.abs(sx[i]) > 22) {
        sz[i] = ZFAR
        sx[i] = (rnd() - 0.5) * 34
        sy[i] = (rnd() - 0.5) * 20
      }
      const o = i * 6
      pos[o] = sx[i]
      pos[o + 1] = sy[i]
      pos[o + 2] = sz[i] - len * sm[i]
      pos[o + 3] = sx[i]
      pos[o + 4] = sy[i]
      pos[o + 5] = sz[i]
    }
    starGeo.attributes.position.needsUpdate = true

    // pulses
    cool -= 1
    if (sp > 0.014 && cool <= 0 && !rm) {
      const p = pulses.find((m) => m.t < 0)
      if (p) {
        p.t = 0
        cool = 22
      }
    }
    pulses.forEach((p) => {
      if (p.t < 0) return
      p.t += 0.016
      const k = p.t / 1.1
      if (k >= 1) {
        p.t = -1
        p.mat.opacity = 0
        return
      }
      p.mesh.scale.setScalar(1.2 + k * (RAD + 1.4))
      p.mat.opacity = 0.38 * (1 - k)
    })
    host.style.setProperty('--ts-glow', (9 + Math.min(14, sp * 700)).toFixed(1))

    // tiles face the camera; the ones at the back dim
    const pinned = opts.getPinned()
    const hov = opts.getHover()
    spin.getWorldQuaternion(q).invert()
    const c = Math.cos(ring.rotation.x)
    tiles.forEach((t, i) => {
      const on = pinned.has(i)
      const hv = i === hov || i === hovered
      const s = hv ? 1.16 : on ? 1.04 : 1
      t.inner.scale.setScalar(t.inner.scale.x + (TILE * s - t.inner.scale.x) * 0.2)
      t.group.quaternion.copy(q)
      t.group.getWorldPosition(v)
      const front = MathUtils.clamp((v.z / (RAD * Math.max(c, 0.35)) + 1) / 2, 0, 1)
      const opacity = (L ? 0.7 : 0.45) + (L ? 0.3 : 0.55) * front
      t.face.opacity = opacity
      t.body.opacity = opacity
      t.body.color.lerp(on || hv ? accent : base, 0.2)
    })
    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(frame)

  return {
    setInput(x, y) {
      joyX = x
      joyY = y
    },
    nudge,
    setActive(a) {
      active = a
    },
    measure() {
      const box = new Box3()
      const p = new Vector3()
      const saveSpin = spin.rotation.y
      const saveTilt = ring.rotation.x
      const saveScale = ring.scale.x
      const saveX = ring.position.x
      let minX = 9
      let maxX = -9
      let minY = 9
      let maxY = -9
      for (const tl of [TILT_MIN, 0, BASE_TILT, TILT_MAX]) {
        for (let a = 0; a < 6.3; a += 0.4) {
          ring.rotation.x = tl
          ring.scale.setScalar(1 / (1 + 0.5 * Math.abs(Math.sin(tl))))
          ring.position.x = 0.25
          spin.rotation.y = a
          ring.updateMatrixWorld(true)
          camera.updateMatrixWorld(true)
          for (const t of tiles) {
            t.inner.scale.setScalar(TILE * 1.16)
            t.group.updateMatrixWorld(true)
            box.setFromObject(t.group)
            for (const x of [box.min.x, box.max.x])
              for (const y of [box.min.y, box.max.y])
                for (const z of [box.min.z, box.max.z]) {
                  p.set(x, y, z).project(camera)
                  minX = Math.min(minX, p.x)
                  maxX = Math.max(maxX, p.x)
                  minY = Math.min(minY, p.y)
                  maxY = Math.max(maxY, p.y)
                }
          }
        }
      }
      spin.rotation.y = saveSpin
      ring.rotation.x = saveTilt
      ring.scale.setScalar(saveScale)
      ring.position.x = saveX
      return { minX, maxX, minY, maxY }
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('keydown', onKey)
      ;[bodyGeo, faceGeo, gemGeo, edgesGeo, starGeo, pulseGeo, beadGeo].forEach((g) => g.dispose())
      scene.traverse((o) => {
        const m = (o as Mesh).material
        if (Array.isArray(m)) m.forEach((x) => x.dispose())
        else if (m) m.dispose()
        const g = (o as Mesh).geometry
        if (g) g.dispose()
      })
      textures.forEach((t) => t.dispose())
      haloTex.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
