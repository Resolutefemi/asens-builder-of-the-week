/**
 * Skill tracks — the discipline a builder identifies with. Each track gets its
 * own leaderboard, so a graphic designer is never ranked against a backend dev.
 */
export const TRACKS = [
  {
    slug: "frontend",
    label: "Frontend",
    blurb: "Interfaces, design systems and everything the browser renders.",
  },
  {
    slug: "backend",
    label: "Backend",
    blurb: "APIs, data models, queues and the machinery behind the screen.",
  },
  {
    slug: "devops",
    label: "DevOps",
    blurb: "Pipelines, infrastructure, observability and shipping safely.",
  },
  {
    slug: "uiux",
    label: "UI/UX Design",
    blurb: "Flows, prototypes and the experience people actually feel.",
  },
  {
    slug: "product",
    label: "Product Design",
    blurb: "Turning a problem into a product people keep using.",
  },
  {
    slug: "graphic",
    label: "Graphic Design",
    blurb: "Brand, posters, social art and the visual voice of a build.",
  },
] as const;

export type TrackSlug = (typeof TRACKS)[number]["slug"];

const BY_SLUG = new Map(TRACKS.map((t) => [t.slug, t]));
const BY_LABEL = new Map(TRACKS.map((t) => [t.label.toLowerCase(), t]));

export function isTrack(value: unknown): value is TrackSlug {
  return typeof value === "string" && BY_SLUG.has(value as TrackSlug);
}

export function trackBySlug(slug: string | null | undefined) {
  if (!slug) return null;
  return BY_SLUG.get(slug as TrackSlug) ?? null;
}

/** Accepts a stored slug or the full label, returns the canonical slug. */
export function normalizeTrack(value: unknown): TrackSlug | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v) return null;
  if (BY_SLUG.has(v as TrackSlug)) return v as TrackSlug;
  const byLabel = BY_LABEL.get(v.toLowerCase());
  return byLabel ? byLabel.slug : null;
}

export function trackLabel(slug: string | null | undefined): string {
  return trackBySlug(slug)?.label ?? "Verified student";
}
