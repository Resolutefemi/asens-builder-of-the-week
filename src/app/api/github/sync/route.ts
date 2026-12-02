import { NextRequest, NextResponse } from "next/server";
import { getCurrentStudent } from "@/lib/auth";
import { isGitHubStale, syncGitHubStudent } from "@/lib/github";

export const runtime = "nodejs";

/**
 * Refresh the signed-in builder's GitHub snapshot. Called by the profile's
 * "Refresh" button and safe to point a daily cron at.
 */
export async function POST(req: NextRequest) {
  const student = await getCurrentStudent();
  if (!student) {
    return NextResponse.json({ error: "Sign in to refresh GitHub stats." }, { status: 401 });
  }
  if (!student.githubUsername) {
    return NextResponse.json({ error: "Link a GitHub account first." }, { status: 400 });
  }

  const body = (await req.json().catch(() => ({}))) as { force?: boolean };
  if (!body.force && !isGitHubStale(student.githubSyncedAt)) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      stats: {
        followers: student.githubFollowers,
        following: student.githubFollowing,
        publicRepos: student.githubPublicRepos,
        stars: student.githubStars,
        commits: student.githubCommits,
        languages: student.githubLanguages,
      },
    });
  }

  const stats = await syncGitHubStudent(student.id, student.githubUsername);
  if (!stats) {
    return NextResponse.json(
      { error: "GitHub did not answer. Try again in a minute." },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true, stats });
}
