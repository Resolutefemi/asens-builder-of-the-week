import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentStudent } from "@/lib/auth";

export const runtime = "nodejs";

/** Comment authors always surface their public (display) name. */
function withPublicName<T extends { student: { fullName: string; displayName: string | null } }>(
  comment: T
) {
  const { displayName, ...student } = comment.student;
  return { ...comment, student: { ...student, fullName: displayName?.trim() || student.fullName } };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const comments = await db.comment.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "asc" },
    include: {
      student: {
        select: { fullName: true, displayName: true, level: true, avatarMediaId: true },
      },
    },
  });
  return NextResponse.json({ comments: comments.map(withPublicName) });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const student = await getCurrentStudent();
  if (!student) {
    return NextResponse.json(
      { error: "Only verified students can leave feedback." },
      { status: 401 }
    );
  }
  const { id } = await params;
  const project = await db.project.findUnique({
    where: { id },
    select: { id: true, disqualified: true },
  });
  if (!project || project.disqualified) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }
  const body = (await req.json()) as { body?: string };
  const text = (body.body ?? "").trim();
  if (text.length < 2 || text.length > 600) {
    return NextResponse.json({ error: "Comment must be 2-600 characters." }, { status: 400 });
  }
  const comment = await db.comment.create({
    data: { body: text, studentId: student.id, projectId: project.id },
    include: {
      student: {
        select: { fullName: true, displayName: true, level: true, avatarMediaId: true },
      },
    },
  });
  return NextResponse.json({ ok: true, comment: withPublicName(comment) });
}
