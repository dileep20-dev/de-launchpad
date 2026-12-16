export { TRACK_MODULES } from "@/lib/lms-constants";

export type LmsTrack = { id: string; slug: string; sort_order: number };

export function orderTracksForLms<T extends LmsTrack>(tracks: readonly T[]) {
  return [...tracks].sort((left, right) => {
    const leftIsSql = left.slug === "sql-data-modeling" || left.slug === "sql-scd";
    const rightIsSql = right.slug === "sql-data-modeling" || right.slug === "sql-scd";
    if (leftIsSql && !rightIsSql) return -1;
    if (rightIsSql && !leftIsSql) return 1;
    if (leftIsSql && rightIsSql && left.slug !== right.slug) {
      return left.slug === "sql-data-modeling" ? -1 : 1;
    }
    return left.sort_order - right.sort_order || left.slug.localeCompare(right.slug);
  });
}

export function getPreviousTrack<T extends LmsTrack>(tracks: readonly T[], slug: string): T | null {
  const ordered = orderTracksForLms(tracks);
  const index = ordered.findIndex((track) => track.slug === slug);
  return index > 0 ? ordered[index - 1] : null;
}

export function isPassingQuizAttempt(attempt: { score: number; total: number; passed: boolean }) {
  return attempt.passed && attempt.total > 0 && attempt.score / attempt.total >= 0.7;
}

export function isAdminEmail(email: string | null | undefined) {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(configuredEmail && email && email.trim().toLowerCase() === configuredEmail);
}
