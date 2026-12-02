import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { readVerifyGrant, setSessionCookie, signSession } from "@/lib/auth";
import { isAdminMatric } from "@/lib/admin";
import { JAMB_REGEX } from "@/lib/verification";
import { normalizeTrack } from "@/lib/tracks";
import { mergeSkills, normalizeSkills } from "@/lib/skills";

export const runtime = "nodejs";

const LEVELS = new Set(["100", "200", "300", "400", "500"]);

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      grant?: string;
      level?: string;
      track?: string;
      skills?: unknown;
      displayName?: string;
    };
    if (!body.grant) {
      return NextResponse.json({ error: "Missing verification grant." }, { status: 400 });
    }
    const grant = await readVerifyGrant(body.grant);
    if (!grant) {
      return NextResponse.json(
        { error: "Verification grant expired. Please verify your ID card again." },
        { status: 401 }
      );
    }

    const admin = isAdminMatric(grant.matricNumber);
    const is100LevelCustom = JAMB_REGEX.test(grant.matricNumber);

    const level =
      typeof body.level === "string" && LEVELS.has(body.level)
        ? body.level
        : is100LevelCustom
          ? "100"
          : null;
    const track = normalizeTrack(body.track);
    const skills = normalizeSkills(body.skills);
    const proposedName = (body.displayName ?? "").trim().slice(0, 40);
    const displayName = proposedName.length >= 2 ? proposedName : "";

    const existing = await db.student.findUnique({
      where: { matricNumber: grant.matricNumber },
      select: { techStack: true, displayName: true },
    });

    const student = await db.student.upsert({
      where: { matricNumber: grant.matricNumber },
      update: {
        idCardHash: grant.cardHash,
        isAdmin: admin,
        displayName: displayName || existing?.displayName || grant.fullName,
        ...(level ? { level } : {}),
        ...(track ? { track } : {}),
        ...(skills.length > 0
          ? { techStack: mergeSkills(existing?.techStack ?? [], skills) }
          : {}),
      },
      create: {
        matricNumber: grant.matricNumber,
        fullName: grant.fullName,
        displayName: displayName || grant.fullName,
        level: level ?? undefined,
        track: track ?? undefined,
        techStack: skills,
        isAdmin: admin,
        idCardHash: grant.cardHash,
      },
    });

    const session = await signSession({
      sub: student.id,
      matric: student.matricNumber,
      admin: student.isAdmin,
    });
    await setSessionCookie(session);

    return NextResponse.json({
      ok: true,
      student: {
        id: student.id,
        fullName: student.fullName,
        displayName: student.displayName,
        matricNumber: student.matricNumber,
        level: student.level,
        track: student.track,
        isAdmin: student.isAdmin,
      },
    });
  } catch (error) {
    console.error("[api/auth/complete]", error);
    return NextResponse.json({ error: "Could not complete sign-in." }, { status: 500 });
  }
}
