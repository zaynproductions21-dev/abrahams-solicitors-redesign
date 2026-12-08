/**
 * The exact marketing opt-in wording shown on enquiry forms. Kept in a plain
 * module (not the "use client" component) so the /api/lead route can import
 * the real string and record what the person actually agreed to.
 * Changing this text changes what future consent records say: keep it in
 * step with the privacy policy's marketing line.
 */
export const MARKETING_OPT_IN_TEXT =
  "Email me occasional updates about changes in UK immigration law and Abrahams' services. I can unsubscribe at any time.";
