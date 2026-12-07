import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

/**
 * Meta Conversions API (server-side) for the housing-disrepair Meta test.
 *
 * WHY (council 2026-12-07): the PPC Lead + Ads Strategist require a clean,
 * de-duplicated conversion signal to bid to — client Pixel + server CAPI
 * sharing one `event_id`. This fires ONLY on a successful council/HA submit
 * (tenure-screened by construction; private renters are declined on-page and
 * never reach this), so the "Lead" event is qualified-by-construction.
 *
 * PRIVACY / DPIA (Imran Shah signed off the data basis 2026-12-07):
 *  - PII is hashed with SHA-256 on THIS server before anything leaves it;
 *    raw email/phone never go to Meta.
 *  - SAFE NO-OP until BOTH META_CAPI_ACCESS_TOKEN and the pixel id are set in
 *    env — mirrors the SalesHub key pattern. On preview/local with no token it
 *    returns { ok: true, skipped: true } and sends nothing to Meta.
 *  - The written DPIA + privacy-notice line covering ad-platform matching is a
 *    LAUNCH PREREQUISITE, tracked separately.
 */

const ACCESS_TOKEN = process.env.META_CAPI_ACCESS_TOKEN || ''
const PIXEL_ID = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || ''
const GRAPH_VERSION = 'v21.0'

function sha256(value: string | undefined | null): string | undefined {
  if (!value) return undefined
  const normalised = value.trim().toLowerCase()
  if (!normalised) return undefined
  return crypto.createHash('sha256').update(normalised).digest('hex')
}

// Phone → digits only (keep country code if present), then hash. Meta expects
// no punctuation. UK numbers entered as 07... are left as-is minus formatting;
// Meta matches best-effort.
function hashPhone(phone: string | undefined | null): string | undefined {
  if (!phone) return undefined
  const digits = phone.replace(/[^0-9]/g, '')
  if (!digits) return undefined
  return crypto.createHash('sha256').update(digits).digest('hex')
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 })
  }

  // Safe no-op before the firm provisions the token / pixel id.
  if (!ACCESS_TOKEN || !PIXEL_ID) {
    return NextResponse.json({ ok: true, skipped: true, reason: 'capi_not_configured' })
  }

  const eventId = typeof body.event_id === 'string' ? body.event_id : undefined
  const eventName = typeof body.event_name === 'string' ? body.event_name : 'Lead'
  const sourceUrl = typeof body.source_url === 'string' ? body.source_url : undefined

  const userData: Record<string, string> = {}
  const em = sha256(typeof body.email === 'string' ? body.email : undefined)
  const ph = hashPhone(typeof body.phone === 'string' ? body.phone : undefined)
  const fn = sha256(typeof body.first_name === 'string' ? body.first_name : undefined)
  const zp = sha256(typeof body.postcode === 'string' ? body.postcode : undefined)
  if (em) userData.em = em
  if (ph) userData.ph = ph
  if (fn) userData.fn = fn
  if (zp) userData.zp = zp
  // Client IP + UA improve match quality and are standard for CAPI.
  const ua = req.headers.get('user-agent')
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (ua) userData.client_user_agent = ua
  if (ip) userData.client_ip_address = ip

  const payload = {
    data: [
      {
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        action_source: 'website',
        ...(eventId ? { event_id: eventId } : {}),
        ...(sourceUrl ? { event_source_url: sourceUrl } : {}),
        user_data: userData,
        custom_data: {
          content_category: 'housing-disrepair',
          lead_type: 'qualified-social-tenant',
        },
      },
    ],
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${PIXEL_ID}/events?access_token=${encodeURIComponent(ACCESS_TOKEN)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    )
    const json = await res.json().catch(() => ({}))
    if (!res.ok) {
      return NextResponse.json({ ok: false, status: res.status, meta: json }, { status: 502 })
    }
    return NextResponse.json({ ok: true, events_received: json?.events_received ?? null })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 502 })
  }
}
