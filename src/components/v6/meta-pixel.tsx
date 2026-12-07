'use client'

import { useEffect } from 'react'

/**
 * Consent-gated Meta (Facebook) Pixel for the Meta housing-disrepair test.
 *
 * WHY THIS EXISTS (council 2026-12-07, Meta housing data-build review):
 *  - The dedicated Meta landing page (/housing-disrepair-claim/) needs the
 *    base Pixel present so the gate form's `Lead` event can fire client-side
 *    and so a CLEAN seed (qualified council/HA submits) can accumulate for a
 *    future lookalike. Until this exists, `trackMetaLead()` in
 *    meta-housing-gate-form.tsx is a no-op.
 *
 * PRIVACY / PECR / SRA (Imran Shah signed off the data basis 2026-12-07):
 *  - fbevents.js is loaded ONLY after the visitor accepts the cookie banner
 *    (localStorage `abrahams-cookie-consent-v1` → decision === "accepted").
 *    Before consent it contributes 0 bytes and sets no _fbp/_fbc cookies.
 *  - Re-checks on the shared consent-changed event so it activates the moment
 *    the visitor accepts, and never before.
 *  - Pixel ID comes from env (NEXT_PUBLIC_META_PIXEL_ID). Nothing loads until
 *    that is set in Vercel production (housing dataset 2088943391704146), so
 *    this is inert on preview/local unless explicitly configured.
 *
 * Mount this ONLY on the Meta landing page, not site-wide — the test is
 * scoped to that page's traffic.
 */

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || ''
const COOKIE_KEY = 'abrahams-cookie-consent-v1'
const CONSENT_EVENT = 'abrahams:consent-changed'

function hasConsent(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = window.localStorage.getItem(COOKIE_KEY)
    if (!raw) return false
    return JSON.parse(raw)?.decision === 'accepted'
  } catch {
    return false
  }
}

let loaded = false

function loadPixel() {
  if (loaded || !PIXEL_ID || typeof window === 'undefined') return
  const w = window as unknown as {
    fbq?: ((...args: unknown[]) => void) & {
      queue?: unknown[]
      loaded?: boolean
      version?: string
      callMethod?: (...args: unknown[]) => void
      push?: (...args: unknown[]) => void
    }
    _fbq?: unknown
  }
  // Standard Meta Pixel bootstrap (fbevents.js), but only reached post-consent.
  if (!w.fbq) {
    const n = function (this: unknown, ...args: unknown[]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const self = n as any
      if (self.callMethod) {
        self.callMethod.apply(n, args)
      } else {
        self.queue.push(args)
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any
    n.queue = []
    n.loaded = true
    n.version = '2.0'
    w.fbq = n
    if (!w._fbq) w._fbq = n
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(script)
  }
  w.fbq!('init', PIXEL_ID)
  w.fbq!('track', 'PageView')
  loaded = true
}

/**
 * Drop <MetaPixel /> inside the Meta landing page. Renders nothing.
 */
export function MetaPixel() {
  useEffect(() => {
    const activate = () => {
      if (hasConsent()) loadPixel()
    }
    activate()
    window.addEventListener(CONSENT_EVENT, activate)
    return () => window.removeEventListener(CONSENT_EVENT, activate)
  }, [])
  return null
}
