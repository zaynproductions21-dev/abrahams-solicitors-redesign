/**
 * Single source of truth for published review figures.
 *
 * WHY THIS EXISTS. These numbers were hardcoded in at least seven places and
 * drifted apart, in two different ways:
 *
 *   1. They went stale. Google was published as "63 reviews" across the site
 *      and in llms.txt; by 25 Nov 2026 it was 73. Before that it was published
 *      as "5.0 · 5-star rated" on 29 pages while the real figure was 4.7.
 *   2. They were MIS-ATTRIBUTED. /uk-spouse-visa/ and /uk-spouse-visa-from-us/
 *      both read "5.0 Google · 97 reviews" — an inflated rating, and Verified
 *      Reviews' review count credited to Google. Both pages linked nowhere, so
 *      nothing contradicted it on the page; the contradiction was only visible
 *      to a reader who checked the Google listing.
 *
 *   3. The rating was paired with A DENOMINATOR THE PLATFORM DOES NOT USE
 *      FOR IT. Verified Reviews scores the last 12 months (63 reviews) and
 *      separately reports an all-time total (97). The site published
 *      "4.9 from 97" until 21 Dec 2026. Fixed by splitting `count` (the
 *      rating's denominator) from `totalCount` (everything on the listing).
 *
 * The second and third kinds are the dangerous ones for an SRA-regulated
 * firm: both are a rating claim that the named source does not support.
 *
 * HOW TO UPDATE. Change the numbers here and nowhere else, and move
 * `verifiedOn` to the date you actually read them. Each entry carries the URL
 * the figure came from, so the claim is checkable rather than remembered.
 *
 * BETTER STILL, EVENTUALLY: Google's figure is already available live through
 * the Business Profile API (averageRating / totalReviewCount), and Verified
 * Reviews publishes its own in the certificate page's structured data. Reading
 * them at build time would end the drift for good. This module is the cheap
 * step that makes that a one-file change later.
 */

export type ReviewSource = {
  /** Platform name exactly as it should be shown to a reader. */
  platform: string;
  rating: number;
  /**
   * THE DENOMINATOR OF `rating` — the number of reviews the platform actually
   * computed that score from. This is the only count that may be rendered
   * next to `rating`, and it is the default precisely so that the obvious
   * thing to write ("{rating} from {count} reviews") is the true thing.
   *
   * Where a platform scores a window rather than its whole history, this is
   * the window's count, NOT the all-time total. See VERIFIED_REVIEWS below.
   */
  count: number;
  /**
   * All-time reviews on the listing, set only where the platform publishes a
   * total that differs from `count`. It is the right figure for "read all N
   * at source" links and the wrong figure for any rating claim — read it
   * through totalReviews(), never pair it with `rating`.
   */
  totalCount?: number;
  /** Where the figure was read from. Published as the citation. */
  url: string;
  /** ISO date the figure was last read at source. */
  verifiedOn: string;
};

/**
 * The Bradford listing. Read from the Google Business Profile directly in
 * Chrome on 22 Dec 2026: 4.8 from 77 reviews (was 4.8 / 76 on 11 Dec,
 * 4.7 / 73 on 25 Nov, 4.7 / 63 on 19 Oct).
 *
 * Read from the listing's own rating elements — two of them, agreeing. Do not
 * take this figure from Google's AI Overview on the same page: on 21 Dec it
 * stated a count that the listing itself did not support.
 *
 * Google rates this listing all-time, so unlike VERIFIED_REVIEWS below there
 * is no separate `totalCount`: `count` is both the rating's denominator and
 * the total.
 *
 * Bradford is the only Google listing quoted anywhere on the site. The London
 * listing is a separate profile and rates 3.0 from 2 reviews (read 21 Dec
 * 2026); it is deliberately not published. See the note in src/app/layout.tsx.
 */
export const GOOGLE_REVIEWS: ReviewSource = {
  platform: "Google",
  rating: 4.8,
  count: 77,
  url: "https://search.google.com/local/reviews?placeid=ChIJ8zDryFHne0gRkR-nvRs1aNE",
  verifiedOn: "2026-12-22",
};

/**
 * Read from the live listing on 21 Dec 2026, which states the two figures
 * separately and in these words:
 *
 *   "4.9 — Based on 63 reviews from the last 12 months"
 *   "Total: 97 reviews since 18/11/2025"
 *
 * THE 4.9 AND THE 97 ARE DIFFERENT POPULATIONS. Until 21 Dec 2026 this module
 * stored them as `rating: 4.9, count: 97`, so the whole site published
 * "4.9 from 97 reviews" — a rating the named source does not support, which
 * is the exact failure this file was written to prevent (see the header, and
 * the /uk-spouse-visa/ mis-attribution it describes).
 *
 * The earlier reading was taken from the certificate page's structured data,
 * which emits ratingValue alongside an all-time reviewCount; pairing those
 * two in markup is what produced the wrong claim. Read the rendered listing,
 * which labels each number, rather than the structured data, which does not.
 *
 * `count` is therefore the rating's own denominator (63). The all-time total
 * lives in `totalCount` and is for "read all N" links only.
 */
export const VERIFIED_REVIEWS: ReviewSource = {
  platform: "Verified Reviews",
  rating: 4.9,
  count: 63,
  totalCount: 97,
  url: "https://www.verified-reviews.co.uk/reviews/abrahamssolicitors.co.uk",
  verifiedOn: "2026-12-21",
};

/**
 * Read by hand from the listing on 11 Dec 2026: 4.8 from 23 (was 4.8 / 22 on
 * 19 Oct). The listing refuses automated requests, so this figure must be
 * re-read in a browser by a human before being changed.
 */
export const REVIEWSOLICITORS: ReviewSource = {
  platform: "ReviewSolicitors",
  rating: 4.8,
  count: 23,
  url: "https://www.reviewsolicitors.co.uk/west-yorkshire/bradford/abrahams-yorkshire-limited",
  verifiedOn: "2026-12-11",
};

/**
 * Every review on the listing — what a "read all N at source" link should
 * say. Never pair the result with a rating: for that, use `count`.
 */
export function totalReviews(s: ReviewSource): number {
  return s.totalCount ?? s.count;
}

/** "4.9 from 63 reviews" — rating and its own denominator. */
export function ratingLine(s: ReviewSource): string {
  return `${s.rating} from ${s.count} reviews`;
}

/** "Verified Reviews 4.9 · 63 reviews" — use where the platform must be named. */
export function attributedLine(s: ReviewSource): string {
  return `${s.platform} ${s.rating} · ${s.count} reviews`;
}
