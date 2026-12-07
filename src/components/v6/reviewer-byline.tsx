import Link from "next/link";
import { Calendar } from "lucide-react";
import { JsonLd, personSchema } from "@/components/v6/jsonld";
import type { Solicitor } from "@/lib/team";

/**
 * Reusable E-E-A-T reviewer byline — the visible "Reviewed by [solicitor]" block
 * plus the matching Person JSON-LD, emitted together so the schema can never drift
 * from what the page shows. Extracted from the slug-template service page so every
 * YMYL content page (and other Zayn sites) can drop in the same verified block.
 *
 * Use ONLY on substantive legal-content pages. Do NOT put it on utility/transactional
 * pages (contact, privacy, terms, thank-you): a review byline there reads as
 * performative, which the E-E-A-T research says can actively hurt trust.
 *
 * Every field comes from the verified SRA register record in team.ts — never invent a
 * reviewer, credential, SRA number or admission year.
 */
export function ReviewerByline({
  author,
  lastReviewed,
  withSchema = true,
  className = "",
}: {
  author: Solicitor;
  /** e.g. "November 2026". Omit to hide the line (but prefer a real, current review date). */
  lastReviewed?: string | null;
  /** Emit the Person JSON-LD alongside the visible block. Set false if the page already emits it. */
  withSchema?: boolean;
  className?: string;
}) {
  return (
    <>
      {withSchema && (
        <JsonLd
          data={personSchema({
            name: author.name,
            jobTitle: author.role,
            sraNumber: author.sraNumber,
            sraUrl: author.sraUrl,
            bio: author.short,
            slug: author.slug,
          })}
        />
      )}
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="w-10 h-10 rounded-full bg-brand-navy text-white flex items-center justify-center font-bold text-sm shrink-0">
          {author.name.split(" ").map((n) => n[0]).join("")}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-slate-700">
            Reviewed by{" "}
            <Link href="/our-team/" className="font-semibold text-slate-900 hover:text-brand-red">
              {author.name}
            </Link>{" "}
            &mdash; {author.role.toLowerCase()}.
          </p>
          <p className="text-xs text-slate-400">
            SRA #{author.sraNumber} &middot; Admitted {author.admittedYear} &middot;{" "}
            <a
              href={author.sraUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-red underline-offset-2 hover:underline"
            >
              Verify on SRA register
            </a>
          </p>
          {lastReviewed && (
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Last reviewed: {lastReviewed}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
