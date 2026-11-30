// app/api/og/route.tsx
// "Stash folders" share card: white sheet, large title, and a blue drawer where
// the folder for the page's section is pulled out. Same system as the LinkedIn cover.
import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'

export const runtime = 'edge'

// Satori cannot read woff2 or CSS variables, so the brand fonts are bundled as TTF
// (OFL, licences alongside) and the light-theme token values are repeated as hex.
const sans = fetch(new URL('./fonts/DMSans-Bold.ttf', import.meta.url)).then((r) => r.arrayBuffer())
const mono = fetch(new URL('./fonts/JetBrainsMono-Bold.ttf', import.meta.url)).then((r) =>
  r.arrayBuffer()
)

const INK = '#0F172A'
const BLUE = '#2563EB'

const FOLDERS = [
  { key: 'blog', label: 'Blog', top: 84, width: 214 },
  { key: 'lab', label: 'Lab', top: 262, width: 232 },
  { key: 'projects', label: 'Projects', top: 440, width: 250 },
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  // Length-capped: these are attacker-controllable query params on a public
  // edge function, and rendering an unbounded string into an ImageResponse is
  // free compute amplification. Real titles fit well within this.
  const title = (searchParams.get('title') ?? 'DevStash').slice(0, 150)

  // `section` comes from the page's path (buildMetadata). URLs built without it
  // (JSON-LD images) still light the right folder from `type`.
  const type = searchParams.get('type')
  const section =
    searchParams.get('section') ??
    (type === 'article' ? 'blog' : type === 'project' ? 'projects' : '')

  // Length-based title scaling so long titles never overflow the 1200x630 canvas.
  const n = title.length
  const titleSize = n > 120 ? 48 : n > 90 ? 54 : n > 75 ? 60 : n > 58 ? 68 : n > 40 ? 78 : 94

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        background: '#FFFFFF',
        color: INK,
        fontFamily: 'DM Sans',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 54,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          fontSize: 44,
          letterSpacing: '-0.04em',
        }}
      >
        <svg width="64" height="64" viewBox="0 0 100 100">
          <rect width="100" height="100" rx="22" fill="#0B0F19" />
          <path
            d="M23 34L46 50L23 66"
            fill="none"
            stroke="#3B82F6"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="53" y="57" width="26" height="7" rx="3.5" fill="#8B5CF6" />
        </svg>
        <div style={{ display: 'flex' }}>
          <span style={{ color: BLUE }}>Dev</span>
          <span>Stash</span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 140,
          width: 780,
          height: 370,
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <div style={{ fontSize: titleSize, lineHeight: 1.06, letterSpacing: '-0.035em' }}>
          {title}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 64,
          bottom: 52,
          display: 'flex',
          fontFamily: 'JetBrains Mono',
          fontSize: 30,
          color: '#1D4ED8',
        }}
      >
        devstash.me
      </div>

      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          width: 300,
          height: 630,
          display: 'flex',
          background: BLUE,
        }}
      >
        {FOLDERS.map((folder) => {
          const open = folder.key === section
          const width = open ? 262 : folder.width
          const fill = open ? '#FFFFFF' : '#3B74EE'
          return (
            <div
              key={folder.key}
              style={{
                position: 'absolute',
                right: 0,
                top: folder.top - 22,
                width,
                height: 150,
                display: 'flex',
              }}
            >
              {/* folder tab */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: 110,
                  height: 40,
                  borderRadius: '14px 14px 0 0',
                  background: fill,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 22,
                  width,
                  height: 128,
                  borderRadius: '18px 0 0 18px',
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 30,
                  fontSize: 38,
                  background: fill,
                  color: open ? INK : '#FFFFFF',
                }}
              >
                {folder.label}
              </div>
            </div>
          )
        })}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'DM Sans', data: await sans, weight: 700 },
        { name: 'JetBrains Mono', data: await mono, weight: 700 },
      ],
    }
  )
}
