import { useCallback, useEffect, useState } from 'react'
import { TOC } from '../content/toc'

/** Tracks which notes section is under the header while scrolling, and scrolls to one on request. */
export function useActiveSection() {
  const [activeId, setActiveId] = useState(TOC[0].id)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting)
        if (visible) setActiveId(visible.target.id)
      },
      { rootMargin: '-72px 0px -70% 0px' },
    )
    for (const t of TOC) {
      const el = document.getElementById(t.id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  const scrollTo = useCallback((id: string) => {
    setActiveId(id)
    document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [])

  return { activeId, scrollTo }
}
