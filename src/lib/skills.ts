/**
 * Languages and tools offered as one-tap chips across verification, settings
 * and the submit form. Anything not listed here can still be typed by hand —
 * this is a shortcut list, not a whitelist.
 */
export const PROGRAMMING_LANGUAGES = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Rust",
  "Go",
  "Java",
  "Kotlin",
  "Swift",
  "Dart",
  "C#",
  "C++",
  "PHP",
  "Ruby",
  "SQL",
  "Solidity",
] as const;

export const TOOLS_AND_FRAMEWORKS = [
  "React",
  "Next.js",
  "Vue",
  "Svelte",
  "Node.js",
  "FastAPI",
  "Django",
  "Flutter",
  "React Native",
  "Postgres",
  "MongoDB",
  "Redis",
  "Prisma",
  "Docker",
  "Kubernetes",
  "AWS",
  "Figma",
  "Tailwind",
] as const;

/** Compact order for the onboarding chips: languages first, then tooling. */
export const SKILL_CHIPS = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Rust",
  "Go",
  "Java",
  "C++",
  "C#",
  "PHP",
  "Kotlin",
  "Swift",
  "Dart",
  "SQL",
  "React",
  "Next.js",
  "Node.js",
  "Flutter",
  "Docker",
  "Figma",
] as const;

export const ALL_SUGGESTED_SKILLS = [...PROGRAMMING_LANGUAGES, ...TOOLS_AND_FRAMEWORKS];

const MAX_SKILLS = 8;
const MAX_SKILL_LENGTH = 24;

/** Clean a raw client value into unique, trimmed skill tags. */
export function normalizeSkills(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const skills: string[] = [];
  for (const raw of input) {
    if (typeof raw !== "string") continue;
    const skill = raw.trim();
    if (!skill || skill.length > MAX_SKILL_LENGTH) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    skills.push(skill);
    if (skills.length === MAX_SKILLS) break;
  }
  return skills;
}

/** Union of existing and new skills, keeping the original ordering. */
export function mergeSkills(existing: string[], incoming: string[]): string[] {
  return normalizeSkills([...existing, ...incoming]);
}
