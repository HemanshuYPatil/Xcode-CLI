"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import gsap from "gsap"

export function Navbar() {
  const lastScrollY = useRef(0)
  const ticking = useRef(false)
  const isHidden = useRef(false)
  const navbarRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!navbarRef.current) return
    const getScrollY = () =>
      window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0

    lastScrollY.current = getScrollY()
    const minOffset = 72
    gsap.set(navbarRef.current, { yPercent: 0, autoAlpha: 1 })

    const onScroll = () => {
      if (ticking.current) return
      ticking.current = true
      window.requestAnimationFrame(() => {
        const currentY = getScrollY()
        const isScrollingDown = currentY > lastScrollY.current
        if (currentY <= minOffset && isHidden.current) {
          isHidden.current = false
          gsap.to(navbarRef.current, { yPercent: 0, autoAlpha: 1, duration: 0.28, ease: "power2.out" })
        } else if (currentY > minOffset && isScrollingDown && !isHidden.current) {
          isHidden.current = true
          gsap.to(navbarRef.current, { yPercent: -110, autoAlpha: 0, duration: 0.28, ease: "power2.out" })
        } else if (!isScrollingDown && isHidden.current) {
          isHidden.current = false
          gsap.to(navbarRef.current, { yPercent: 0, autoAlpha: 1, duration: 0.28, ease: "power2.out" })
        }
        lastScrollY.current = currentY
        ticking.current = false
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    document.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("scroll", onScroll)
    }
  }, [])

  return (
    <header data-component="top" className="navbar" ref={navbarRef}>
      <div className="navbar-inner">
        <div className="navbar-brand" aria-label="Xcode">
          <Image src="/logo.png" alt="Xcode logo" width={132} height={28} priority className="navbar-logo" />
        </div>
        <div className="navbar-actions">
          <a
            href="https://github.com/anomalyco/opencode"
            target="_blank"
            rel="noreferrer"
            className="navbar-cta"
            aria-label="Open GitHub repository"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="navbar-cta-icon">
              <path
                fill="currentColor"
                d="M12 .5C5.65.5.5 5.78.5 12.29c0 5.23 3.44 9.66 8.2 11.23.6.12.82-.27.82-.59 0-.29-.01-1.06-.02-2.08-3.34.74-4.04-1.65-4.04-1.65-.55-1.42-1.35-1.8-1.35-1.8-1.1-.77.08-.76.08-.76 1.22.09 1.86 1.28 1.86 1.28 1.08 1.9 2.83 1.35 3.52 1.03.11-.81.42-1.35.76-1.66-2.67-.31-5.48-1.36-5.48-6.06 0-1.34.46-2.43 1.22-3.29-.12-.31-.53-1.58.12-3.29 0 0 1-.33 3.3 1.26a11.2 11.2 0 0 1 3-.41c1.02 0 2.05.14 3 .41 2.3-1.6 3.3-1.26 3.3-1.26.65 1.71.24 2.98.12 3.29.76.86 1.22 1.95 1.22 3.29 0 4.72-2.81 5.74-5.49 6.05.43.38.81 1.11.81 2.24 0 1.62-.02 2.93-.02 3.33 0 .32.22.71.83.59 4.76-1.57 8.19-6 8.19-11.23C23.5 5.78 18.35.5 12 .5Z"
              />
            </svg>
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </header>
  )
}
