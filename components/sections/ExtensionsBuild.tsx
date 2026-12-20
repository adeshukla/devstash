'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Extension } from '@/types/extension'
import './ExtensionsBuild.css'

type Key = 'run' | 'db' | 'format' | 'theme' | 'phone'

const SWITCHES: {
  k: Key
  logo: string
  action: string
  short: string
  say: string
}[] = [
  {
    k: 'run',
    logo: 'php-server',
    action: 'Run it',
    short: 'Run',
    say: 'your folder is now running at my-shop.localhost.',
  },
  {
    k: 'db',
    logo: 'databases',
    action: 'Add data',
    short: 'Data',
    say: 'products arrive from a local MySQL database.',
  },
  {
    k: 'format',
    logo: 'minify-format',
    action: 'Tidy up',
    short: 'Tidy',
    say: 'the code is formatted and the layout lines up.',
  },
  {
    k: 'theme',
    logo: 'theme',
    action: 'Restyle',
    short: 'Style',
    say: 'a new look. The real one restyles your editor.',
  },
  {
    k: 'phone',
    logo: 'live-server',
    action: 'Open on phone',
    short: 'Phone',
    say: 'scan a code and the site is on your phone.',
  },
]
const ALL = SWITCHES.map((s) => s.k)

export type ExtensionLook = Pick<Extension, 'slug' | 'name' | 'windowsOnly' | 'flavour' | 'accent'>

/** The bubbles from the extension videos. Fixed numbers, so server and client agree. */
const BUBBLES = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37 + 5) % 100}%`,
  size: 7 + ((i * 11) % 22),
  seconds: 11 + ((i * 5) % 11),
  delay: -((i * 7) % 17),
}))

/** Product drawings. `id` keeps gradient ids apart between the browser and the phone. */
function art(id: string) {
  return [
    {
      name: 'Mug',
      price: '₹ 320',
      art: (
        <>
          <defs>
            <linearGradient id={`${id}-mug`} x1="0" x2="1">
              <stop stopColor="#e08a4f" />
              <stop offset=".45" stopColor="#c96a34" />
              <stop offset="1" stopColor="#8f4420" />
            </linearGradient>
          </defs>
          <ellipse cx="46" cy="86" rx="30" ry="5" fill="#0002" />
          <path
            d="M66 38c18-2 18 28-3 28"
            fill="none"
            stroke="#a8532a"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path d="M22 28h46v46c0 7-6 12-13 12H35c-7 0-13-5-13-12z" fill={`url(#${id}-mug)`} />
          <ellipse cx="45" cy="28" rx="23" ry="6" fill="#7c3a1b" />
          <ellipse cx="45" cy="29" rx="18" ry="4" fill="#4a2312" />
          <path d="M29 38v34" stroke="#fff5" strokeWidth="4" strokeLinecap="round" />
        </>
      ),
    },
    {
      name: 'Notebook',
      price: '₹ 180',
      art: (
        <>
          <defs>
            <linearGradient id={`${id}-book`} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#1d7a70" />
              <stop offset="1" stopColor="#0b3f3a" />
            </linearGradient>
          </defs>
          <ellipse cx="52" cy="90" rx="32" ry="4" fill="#0002" />
          <path d="M27 15h48v74H27z" fill="#f3ead2" />
          <rect x="22" y="10" width="49" height="76" rx="5" fill={`url(#${id}-book)`} />
          <path d="M31 10v76" stroke="#0006" strokeWidth="2" />
          <rect x="58" y="10" width="5" height="76" fill="#f2a640" />
          <rect x="36" y="26" width="18" height="12" rx="2" fill="#f3ead2" />
          <path d="M39 30h12M39 34h8" stroke="#0b3f3a" strokeWidth="1.5" />
        </>
      ),
    },
    {
      name: 'Tote bag',
      price: '₹ 450',
      art: (
        <>
          <defs>
            <linearGradient id={`${id}-tote`} x1="0" x2="1">
              <stop stopColor="#efe2c2" />
              <stop offset="1" stopColor="#cdb98d" />
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="91" rx="34" ry="4" fill="#0002" />
          <path
            d="M35 38V24c0-20 30-20 30 0v14"
            fill="none"
            stroke="#a8946a"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M20 34h60l6 56H14z" fill={`url(#${id}-tote)`} />
          <path d="M22 40h56" stroke="#a8946a" strokeDasharray="3 3" />
          <circle cx="50" cy="63" r="12" fill="#3b2a4f" />
          <circle cx="55" cy="56" r="4" fill="#f2a640" />
        </>
      ),
    },
  ]
}

function Shop({ id, cart, onAdd }: { id: string; cart: number; onAdd: () => void }) {
  return (
    <div className="shop">
      <div className="nav">
        <span className="brand">
          <i />
          my-shop
        </span>
        <span className="menu">Shop</span>
        <span className="menu">About</span>
        <span className="cart">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2" />
          </svg>
          <span className={cart ? 'count bump' : 'count'} key={cart}>
            {cart}
          </span>
        </span>
      </div>
      <div className="title">
        <b>New this week</b>
        <span>3 products</span>
      </div>
      <div className="goods">
        {art(id).map((g) => (
          <div className="good" key={g.name}>
            <div className="pic">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                {g.art}
              </svg>
            </div>
            <div className="meta">
              <div>
                <b>{g.name}</b>
                <small>{g.price}</small>
              </div>
              <button type="button" className="add" onClick={onAdd} aria-label={`Add ${g.name}`}>
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Home page pointer to /extensions: five switches, one per extension, turn a
 * folder of PHP files into a shop. Plays itself once when scrolled into view;
 * any click stops that.
 */
export function ExtensionsBuild({ looks }: { looks: ExtensionLook[] }) {
  const switches = SWITCHES.map((s) => ({ ...s, ...looks.find((l) => l.slug === s.logo)! }))
  const [on, setOn] = useState<Key[]>([])
  const [last, setLast] = useState<Key | null>(null)
  const [cart, setCart] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const autoplay = useRef<{ watcher?: IntersectionObserver; timers: number[] }>({ timers: [] })

  const stop = useCallback(() => {
    autoplay.current.watcher?.disconnect()
    autoplay.current.timers.forEach(window.clearTimeout)
  }, [])

  // Everything needs the site to be running, so "run" comes on with the first switch.
  const flip = (k: Key) => {
    setLast(k)
    setOn((was) => {
      if (!was.includes(k)) return [...new Set<Key>([...was, 'run', k])]
      return k === 'run' ? [] : was.filter((x) => x !== k)
    })
  }

  useEffect(() => {
    const play = autoplay.current
    play.watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        play.watcher?.disconnect()
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setOn(ALL)
        play.timers = ALL.map((k, i) =>
          window.setTimeout(
            () => {
              setLast(k)
              setOn(ALL.slice(0, i + 1))
            },
            700 + i * 1300
          )
        )
      },
      { threshold: 0.35 }
    )
    if (root.current) play.watcher.observe(root.current)
    return stop
  }, [stop])

  const full = on.length === ALL.length
  const running = on.includes('run')
  const said = switches.find((s) => s.k === last && on.includes(s.k))
  const add = () => {
    stop()
    setCart((n) => n + 1)
  }

  return (
    <section
      className="xb border-ds-border bg-ds-bg cv-auto border-t"
      aria-labelledby="home-extensions-heading"
    >
      <div className="fizz" aria-hidden="true">
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            style={
              {
                left: b.left,
                '--size': `${b.size}px`,
                '--c': switches[i % switches.length].accent,
                animationDuration: `${b.seconds}s`,
                animationDelay: `${b.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div
        ref={root}
        className={['wrap max-w-site mx-auto px-6', ...on.map((k) => `on-${k}`)].join(' ')}
      >
        <div className="intro">
          <h2 id="home-extensions-heading" className="text-ds-text font-bold tracking-tight">
            <span>Flip five switches.</span> <span>Watch a folder become a site.</span>
          </h2>
          <p className="text-ds-muted mt-3">Each switch is one of my free VS Code extensions.</p>
        </div>

        {/* A drawing of a site, not page content: keep it out of search snippets. */}
        <div className="stage" data-nosnippet>
          <div className="browser">
            <div className="tabs" aria-hidden="true">
              <div className="tab">
                <Image src="/images/extensions/php-server.png" alt="" width={16} height={16} />
                <span>{running ? 'my-shop' : 'index.php'}</span>
                <i>×</i>
              </div>
              <div className="win">
                <span>–</span>
                <span>□</span>
                <span>×</span>
              </div>
            </div>
            <div className="addr" aria-hidden="true">
              <svg className="arrow" viewBox="0 0 24 24">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              <svg className="arrow" viewBox="0 0 24 24">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              <svg className="arrow" viewBox="0 0 24 24">
                <path d="M20 11a8 8 0 10-2 6M20 5v6h-6" />
              </svg>
              <div className="url">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 8v.1" />
                </svg>
                <span>{running ? 'my-shop.localhost' : 'C:\\sites\\my-shop'}</span>
              </div>
              <span className="onphone">
                <Image src="/images/extensions/live-server.png" alt="" width={18} height={18} />
                <span>On your phone</span>
              </span>
            </div>
            <div className="view">
              <div className="editor" aria-hidden="true">
                <div className="tree">
                  <b>MY-SHOP</b>
                  <div className="open">index.php</div>
                  <div>products.php</div>
                  <div>style.css</div>
                  <div>.env</div>
                </div>
                <pre className="code">
                  <i className="kw">&lt;?php</i>
                  {'\n'}
                  <i className="kw">require</i> <i className="str">&apos;products.php&apos;</i>;
                  {'\n\n'}
                  <i className="var">$db</i> = <i className="kw">new</i> PDO(
                  <i className="var">$dsn</i>, <i className="var">$user</i>,{' '}
                  <i className="var">$pass</i>);{'\n'}
                  <i className="var">$goods</i> = <i className="var">$db</i>-&gt;query({'\n  '}
                  <i className="str">&apos;SELECT name, price FROM goods&apos;</i>
                  {'\n'});{'\n\n'}
                  <i className="kw">foreach</i> (<i className="var">$goods</i>{' '}
                  <i className="kw">as</i> <i className="var">$item</i>) {'{'}
                  {'\n  '}
                  <i className="kw">echo</i> card(<i className="var">$item</i>);{'\n}'}
                </pre>
                <span className="hint">Nothing is running yet</span>
              </div>
              <Shop id="xb-big" cart={cart} onAdd={add} />
            </div>
          </div>

          <div className="phone">
            <div className="screen">
              <div className="island" />
              <div className="time" aria-hidden="true">
                <span>9:41</span>
                <svg viewBox="0 0 34 11">
                  <path d="M0 8h2v3H0zM4 6h2v5H4zM8 3h2v8H8zM12 0h2v11h-2zM19 1h12v9H19zM32 4h2v3h-2z" />
                </svg>
              </div>
              <div className="wait">
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <path d="M6 16V8a2 2 0 012-2h8M32 6h8a2 2 0 012 2v8M42 32v8a2 2 0 01-2 2h-8M16 42H8a2 2 0 01-2-2v-8M12 24h24" />
                </svg>
                Switch on Live Server and the site lands here
              </div>
              <Shop id="xb-small" cart={cart} onAdd={add} />
              <div className="home" />
            </div>
          </div>
        </div>

        <div className="switches">
          {switches.map((s) => (
            <button
              key={s.k}
              type="button"
              className="sw"
              aria-pressed={on.includes(s.k)}
              aria-label={`${s.action}: ${s.name}${s.windowsOnly ? ', Windows only' : ''}`}
              style={{ '--a': s.accent, '--f': s.flavour } as CSSProperties}
              onClick={() => {
                stop()
                flip(s.k)
              }}
            >
              <Image src={`/images/extensions/${s.logo}.png`} alt="" width={44} height={44} />
              <b>
                <span className="long">{s.action}</span>
                <span className="short">{s.short}</span>
              </b>
              <small>
                {s.name}
                {s.windowsOnly && ' · Windows'}
              </small>
              <span className="toggle" aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="foot">
          <p aria-live="polite">
            {full ? (
              <>
                <strong>5 of 5.</strong> A working shop, and nothing else to install.
              </>
            ) : said ? (
              <>
                <strong>{said.name}:</strong> {said.say}
              </>
            ) : (
              <>
                <strong>{on.length} of 5</strong> switched on.
              </>
            )}
          </p>
          <button
            type="button"
            className="all"
            onClick={() => {
              stop()
              setLast(null)
              setOn(full ? [] : ALL)
            }}
          >
            {full ? 'Reset' : 'Switch all on'}
          </button>
        </div>

        <div className="cta">
          <Link
            href="/extensions"
            className="keycap bg-ds-cta hover:bg-ds-cta-hover inline-flex min-h-12 items-center justify-center rounded-xl px-6 text-[15px] font-semibold text-white [--edge:var(--color-ds-cta-edge)]"
          >
            Get the extensions →
          </Link>
          <p className="text-ds-muted">PHP Server and Databases are Windows only.</p>
        </div>
      </div>
    </section>
  )
}
