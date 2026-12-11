'use client'

import { useState, useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import type { SceneTheme } from '@/lib/lab/sceneArt'
import { SceneStudio } from './SceneStudio'
import { TabList, tabPanelProps } from './TabList'
import { useUrlSync } from './useUrlSync'

// The cover artwork is a large file, so it loads only when its tab is opened.
const CoverStudio = dynamic(() => import('./CoverStudio').then((m) => m.CoverStudio), {
  loading: () => <p className="text-ds-muted text-sm">Loading the covers…</p>,
})

const loading = () => <p className="text-ds-muted text-sm">Loading…</p>
const ChartStudio = dynamic(() => import('./NewStudios').then((m) => m.ChartStudio), { loading })
const MockupStudio = dynamic(() => import('./NewStudios').then((m) => m.MockupStudio), { loading })
const FlowStudio = dynamic(() => import('./NewStudios').then((m) => m.FlowStudio), { loading })

const TABS = [
  { id: 'people' as const, label: 'People scenes' },
  { id: 'covers' as const, label: 'Tech covers' },
  { id: 'charts' as const, label: 'Charts' },
  { id: 'mockups' as const, label: 'Device mockups' },
  { id: 'diagrams' as const, label: 'Process diagrams' },
]
type Tab = (typeof TABS)[number]['id']

// The picture follows the site's light/dark switch until the visitor picks one.
const watchTheme = (changed: () => void) => {
  const seen = new MutationObserver(changed)
  seen.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => seen.disconnect()
}
const readTheme = (): SceneTheme =>
  document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'

const SHARE_KEYS = [
  'tab',
  's',
  'a',
  'n',
  'th',
  'c',
  't',
  'h',
  'm',
  'x',
  'p',
  'z',
  'a',
  'l',
  'g',
  'pr',
  'w',
  'k',
]

export function IllustrationStudio() {
  const [tab, setTab] = useState<Tab>('people')
  const [shared, setShared] = useState<Record<string, string> | null>(null)
  const siteTheme = useSyncExternalStore(watchTheme, readTheme, () => 'dark' as const)

  // One reader for share links: it picks the tab and hands the values to that tool.
  useUrlSync({}, (get) => {
    if (!SHARE_KEYS.some((k) => get(k) !== null)) return
    setShared(Object.fromEntries(SHARE_KEYS.map((k) => [k, get(k) ?? ''])))
    const wanted = TABS.find((t) => t.id === get('tab'))
    if (wanted) setTab(wanted.id)
  })

  const Studio = {
    people: SceneStudio,
    covers: CoverStudio,
    charts: ChartStudio,
    mockups: MockupStudio,
    diagrams: FlowStudio,
  }[tab]

  function change(next: Tab) {
    setShared(null)
    setTab(next)
  }

  return (
    <div className="flex flex-col gap-4">
      <TabList
        tabs={TABS}
        value={tab}
        onChange={change}
        label="Kind of illustration"
        prefix="art"
      />
      <div {...tabPanelProps('art', tab)}>
        <Studio shared={shared} siteTheme={siteTheme} />
      </div>
    </div>
  )
}
