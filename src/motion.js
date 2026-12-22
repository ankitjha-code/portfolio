import { useEffect, useRef, useState } from 'react'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

// Adds .is-in to every [data-reveal] once it scrolls into view. Without JS the CSS never hides anything.
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]')
    if (reduced() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

// Id of the section currently crossing the middle of the viewport, for the nav's active state.
export function useActiveSection(ids) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActive(e.target.id)
        else setActive((a) => (a === e.target.id ? '' : a))
      }),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [ids])
  return active
}

// Counts up to `to` when it scrolls into view. The server-rendered text is the final value, and a
// number already on screen at load is left alone, so the reader never sees it drop back to 0.
export function useCountUp(to) {
  const ref = useRef(null)
  const [n, setN] = useState(to)
  useEffect(() => {
    const el = ref.current
    // +24px: the entrance slide (14px) must not make an on-screen number look off-screen
    if (!el || reduced() || el.getBoundingClientRect().top < window.innerHeight + 24) return
    setN(0) // off-screen, so the reset is invisible
    let raf
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 1100)
        setN(Math.round(to * (1 - Math.pow(1 - p, 4))))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to])
  return [ref, n]
}

// Pointer-driven effects on desktop only: magnetic pull on [data-magnetic], spotlight position on [data-spot].
export function usePointerFx() {
  useEffect(() => {
    if (reduced() || !finePointer()) return
    let raf = 0
    let last
    const onMove = (ev) => {
      last = ev
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const t = last.target instanceof Element ? last.target : null
        const mag = t?.closest('[data-magnetic]')
        document.querySelectorAll('[data-magnetic].is-pulled').forEach((el) => {
          if (el !== mag) { el.style.transform = ''; el.classList.remove('is-pulled') }
        })
        if (mag) {
          const r = mag.getBoundingClientRect()
          const x = (last.clientX - (r.left + r.width / 2)) * 0.18
          const y = (last.clientY - (r.top + r.height / 2)) * 0.28
          mag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
          mag.classList.add('is-pulled')
        }
        const spot = t?.closest('[data-spot]')
        if (spot) {
          const r = spot.getBoundingClientRect()
          spot.style.setProperty('--mx', `${last.clientX - r.left}px`)
          spot.style.setProperty('--my', `${last.clientY - r.top}px`)
        }
      })
    }
    // Release any pulled element when the pointer leaves the page or the page scrolls under it.
    const release = () => document.querySelectorAll('[data-magnetic].is-pulled').forEach((el) => {
      el.style.transform = ''
      el.classList.remove('is-pulled')
    })
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', release)
    window.addEventListener('scroll', release, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', release)
      window.removeEventListener('scroll', release)
      cancelAnimationFrame(raf)
    }
  }, [])
}
