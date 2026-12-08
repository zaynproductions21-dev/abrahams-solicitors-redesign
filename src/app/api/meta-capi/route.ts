import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

/**
 * Meta Conversions API (server-side) — multi-dataset.
 *
 * WHY (council 2026-12-07/08): the PPC Lead + Ads Strategist require a clean,
 * de-duplicated conversion signal to bid to — client Pixel + server CAPI
 * sharing one `event_id`. This fires ONLY on a successful qualified submit, so
 * the "Lead" event is qualified-by-construction.
 *
 * DATASETS — CAPI access tokens are DATASET-SCOPED, so each Meta dataset needs
 * its OWN token. The request body's `dataset` field selects which:
 *  - "housing" (DEFAULT when omitted) → Housing Disrepair dataset. Token
 *    META_CAPI_ACCESS_TOKEN, pixel META_PIXEL_ID / NEXT_PUBLIC_META_PIXEL_ID.
 *    (The housing Meta form sends no `dataset`, so it keeps hitting this path
 *    unchanged.)
 *  - "immigration" → Adequate-Maintenance / Partner-Visa dataset. Token
 *    META_CAPI_ACCESS_TOKEN_IMMIGRATION, pixel NEXT_PUBLIC_META_PIXEL_ID_IMMIGRATION.
 *    IMPORTANT: do NOT reuse the housing token here — a token minted for one
 *    dataset cannot send to another.
 *
 * PRIVACY / DPIA: housing basis signed off 2026-12-07; immigration scope
 * cleared by the firm (Imran) 2026-12-08.
 *  - PII is hashed with SHA-256 on THIS server before anything leaves it;
 *    raw email/phone never go to Meta.
 *  - SAFE NO-OP per dataset until BOTH that dataset's token and pixel id are
 *    set in env. Returns { ok: true, skipped: true } and sends nothing.
 */

const GRAPH_VERSION = 'v21.0'

type DatasetKey = 'housing' | 'immigration'

type DatasetConfig = { pixelId: string; token: string; category: string; leadType: string }

function datasetConfig(key: DatasetKey): DatasetConfig {
  if (key === 'immigration') {
    return {
      pixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID_IMMIGRATION || '',
      token: process.env.META_CAPI_ACCESS_TOKEN_IMMIGRATION || '',
      category: 'immigration',
      leadType: 'partner-visa-adequate-maintenance',
    }
  }
  return {
    pixelId: process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || '',
    token: process.env.META_CAPI_ACCESS_TOKEN || '',
    category: 'housing-disrepair',
    leadType: 'qualified-social-tenant',
  }
}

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

  // Dataset selection — default to housing when omitted so the existing
  // housing Meta form (which sends no `dataset`) is unaffected.
  const datasetKey: DatasetKey = body.dataset === 'immigration' ? 'immigration' : 'housing'
  const { pixelId: PIXEL_ID, token: ACCESS_TOKEN, category, leadType } = datasetConfig(datasetKey)

  // Safe no-op before THIS dataset's token / pixel id are provisioned.
  if (!ACCESS_TOKEN || !PIXEL_ID) {
    return NextResponse.json({ ok: true, skipped: true, reason: 'capi_not_configured', dataset: datasetKey })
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
          content_category: category,
          lead_type: leadType,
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
