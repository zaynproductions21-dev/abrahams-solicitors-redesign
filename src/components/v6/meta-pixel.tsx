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
 *  - Pixel ID comes from env, OR an explicit `pixelId` prop for a second
 *    dataset. Housing uses the default env (NEXT_PUBLIC_META_PIXEL_ID →
 *    dataset 2088943391704146). The spouse/adequate-maintenance Meta LP
 *    passes the Immigration dataset (1796719927955579) via prop, sourced
 *    from NEXT_PUBLIC_META_PIXEL_ID_IMMIGRATION. Nothing loads until the
 *    relevant id is set in Vercel production, so this is inert on
 *    preview/local unless explicitly configured.
 *
 * Mount this ONLY on a single Meta landing page, not site-wide — each test
 * is scoped to its own page's traffic, and only one dataset fires per page.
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

function loadPixel(pixelId: string) {
  if (loaded || !pixelId || typeof window === 'undefined') return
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
  w.fbq!('init', pixelId)
  w.fbq!('track', 'PageView')
  loaded = true
}

/**
 * Fire a standard Meta event (e.g. "Lead"). No-op until fbevents.js is
 * loaded — i.e. until the visitor has accepted cookies AND <MetaPixel /> has
 * initialised. Safe to call unconditionally; it silently does nothing
 * pre-consent, so no event leaks before the lawful basis is satisfied.
 */
export function metaTrack(event: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  const w = window as unknown as { fbq?: (...args: unknown[]) => void }
  if (typeof w.fbq === 'function') w.fbq('track', event, params)
}

/**
 * Fire a custom Meta event (e.g. "CalculatorStart", the mid-funnel proxy the
 * campaign optimises to). Same consent-safe no-op behaviour as metaTrack.
 */
export function metaTrackCustom(event: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  const w = window as unknown as { fbq?: (...args: unknown[]) => void }
  if (typeof w.fbq === 'function') w.fbq('trackCustom', event, params)
}

/**
 * Drop <MetaPixel /> inside the Meta landing page. Renders nothing.
 *
 * @param pixelId Optional dataset id. Defaults to NEXT_PUBLIC_META_PIXEL_ID
 *   (housing). The spouse/adequate-maintenance LP passes the Immigration
 *   dataset so attribution lands in the right Events Manager.
 */
export function MetaPixel({ pixelId }: { pixelId?: string } = {}) {
  const id = pixelId || PIXEL_ID
  useEffect(() => {
    const activate = () => {
      if (hasConsent()) loadPixel(id)
    }
    activate()
    window.addEventListener(CONSENT_EVENT, activate)
    return () => window.removeEventListener(CONSENT_EVENT, activate)
  }, [id])
  return null
}
