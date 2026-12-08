"use client";

/**
 * Marketing opt-in for enquiry forms.
 *
 * WHY. The privacy policy says the firm markets only "where you have asked to
 * hear from us" (lawful basis: consent), but until 2026-12-08 no form asked.
 * With no consent and no opt-out offered at collection, emailing an enquirer
 * who never instructed us is unsolicited marketing under PECR reg. 22.
 *
 * RULES THIS COMPONENT KEEPS. Unticked by default (a pre-ticked box is not
 * consent). Optional: the enquiry submits either way, so consent is never a
 * condition of getting advice. The exact wording shown is sent with the lead
 * so SalesHub holds a record of what the person agreed to, and when.
 */

import { MARKETING_OPT_IN_TEXT } from "@/lib/marketing-consent";

export function MarketingOptIn({
  checked,
  onChange,
  dark = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  dark?: boolean;
}) {
  return (
    <label className={`flex items-start gap-2.5 text-xs leading-relaxed cursor-pointer select-none ${dark ? "text-slate-300" : "text-slate-500"}`}>
      <input
        type="checkbox"
        name="marketing_opt_in"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-brand-red cursor-pointer"
      />
      <span>
        {MARKETING_OPT_IN_TEXT}{" "}
        <a href="/privacy-policy/" className="underline hover:text-brand-red">Privacy policy</a>
      </span>
    </label>
  );
}
