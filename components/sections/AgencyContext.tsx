'use client'

// Shared state for the /agencies page: the jobs picked in the explorer or the
// price list, and a link carried over from the link checker. The estimate card
// and the brief form read it, so a choice made anywhere shows up everywhere.

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { EXCLUSIVE, type AgencyJobId } from '@/lib/utils/agencyJobs'

interface AgencyState {
  sel: AgencyJobId[]
  toggle: (id: AgencyJobId) => void
  add: (id: AgencyJobId) => void
  url: string
  setUrl: (v: string) => void
  /** True when `url` came from the link checker, so the form can say so. */
  fromChecker: boolean
  carryLink: (v: string) => void
  /** The agency name typed into the hero drawing, echoed in the headline. */
  brandName: string
  setBrandName: (v: string) => void
}

const Ctx = createContext<AgencyState | null>(null)

export function AgencyProvider({ children }: { children: ReactNode }) {
  const [sel, setSel] = useState<AgencyJobId[]>([])
  const [url, setUrlState] = useState('')
  const [fromChecker, setFromChecker] = useState(false)
  const [brandName, setBrandName] = useState('')

  const add = useCallback((id: AgencyJobId) => {
    setSel((s) => {
      const drop = EXCLUSIVE[id]
      return s.includes(id) ? s : [...s.filter((x) => x !== drop), id]
    })
  }, [])
  const toggle = useCallback((id: AgencyJobId) => {
    setSel((s) => {
      if (s.includes(id)) return s.filter((x) => x !== id)
      const drop = EXCLUSIVE[id]
      return [...s.filter((x) => x !== drop), id]
    })
  }, [])
  const setUrl = useCallback((v: string) => {
    setUrlState(v)
    setFromChecker(false)
  }, [])
  const carryLink = useCallback((v: string) => {
    setUrlState((cur) => cur || v)
    setFromChecker(true)
  }, [])

  const value = useMemo(
    () => ({ sel, toggle, add, url, setUrl, fromChecker, carryLink, brandName, setBrandName }),
    [sel, toggle, add, url, setUrl, fromChecker, carryLink, brandName]
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAgency(): AgencyState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAgency must be used inside <AgencyProvider>')
  return v
}

/** Scroll to the brief form. A real anchor would lose the state change above it. */
export function goToBrief() {
  document.getElementById('brief')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
}
