import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getPreviousTrack, isAdminEmail, isPassingQuizAttempt, orderTracksForLms, TRACK_MODULES } from "@/lib/lms";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type Answers = Record<string, number>;

function isAnswers(value: unknown): value is Answers {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const entries = Object.entries(value as Record<string, unknown>);
  return entries.length === 10 && entries.every(([id, answer]) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) &&
    Number.isInteger(answer) && Number(answer) >= 0,
  );
}

function createCertificateCode(slug: string) {
  const trackCode = slug === "sql-scd" ? "SQL" : slug.toUpperCase().replace(/[^A-Z0-9]+/g, "-");
  const year = new Date().getUTCFullYear();
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `DELP-${trackCode}-${year}-${suffix}`;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== request.nextUrl.origin) {
        return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
  }

  let payload: { trackSlug?: unknown; answers?: unknown };
  try {
    payload = await request.json() as typeof payload;
  } catch {
    return NextResponse.json({ error: "Invalid assessment payload." }, { status: 400 });
  }
  if (typeof payload.trackSlug !== "string" || !/^[a-z0-9-]{1,80}$/.test(payload.trackSlug) || !isAnswers(payload.answers)) {
    return NextResponse.json({ error: "Provide a track and answers to all ten questions." }, { status: 400 });
  }
  const answers = payload.answers;

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Sign in to take this assessment." }, { status: 401 });

  const isAdmin = isAdminEmail(user.email);
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("has_paid")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) return NextResponse.json({ error: "Unable to verify your enrollment." }, { status: 500 });
  if (!profile || (!profile.has_paid && !isAdmin)) {
    return NextResponse.json({ error: "An active enrollment is required to take this assessment." }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: tracks, error: tracksError } = await admin.from("tracks").select("id, slug, sort_order");
  if (tracksError) return NextResponse.json({ error: "Unable to verify track access." }, { status: 500 });
  const orderedTracks = orderTracksForLms(tracks ?? []);
  const track = orderedTracks.find((item) => item.slug === payload.trackSlug);
  if (!track) return NextResponse.json({ error: "Track not found." }, { status: 404 });

  const previousTrack = getPreviousTrack(orderedTracks, track.slug);
  if (!isAdmin && previousTrack) {
    const { data: previousAttempt, error: previousAttemptError } = await admin
      .from("quiz_attempts")
      .select("score, total, passed")
      .eq("user_id", user.id)
      .eq("track_id", previousTrack.id)
      .eq("passed", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (previousAttemptError) return NextResponse.json({ error: "Unable to verify your track progress." }, { status: 500 });
    if (!previousAttempt || !isPassingQuizAttempt(previousAttempt)) {
      return NextResponse.json({ error: "Pass the previous track assessment with at least 70% first." }, { status: 403 });
    }

  }

  if (!isAdmin) {
    const { data: resources, error: resourcesError } = await admin
      .from("resources")
      .select("id, module_number")
      .eq("track_id", track.id);
    if (resourcesError) return NextResponse.json({ error: "Unable to verify module completion." }, { status: 500 });
    const resourceIds = (resources ?? []).map((resource) => resource.id);
    if (resourceIds.length === 0) {
      return NextResponse.json({ error: "Complete every module before taking this assessment." }, { status: 403 });
    }
    const { data: completions, error: completionsError } = await admin
      .from("resource_completions")
      .select("resource_id")
      .eq("user_id", user.id)
      .in("resource_id", resourceIds);
    if (completionsError) return NextResponse.json({ error: "Unable to verify module completion." }, { status: 500 });
    const completedIds = new Set((completions ?? []).map((completion) => completion.resource_id));
    const modulesComplete = TRACK_MODULES.every((module) => {
      const moduleResources = (resources ?? []).filter((resource) => resource.module_number === module.number);
      return moduleResources.length > 0 && moduleResources.every((resource) => completedIds.has(resource.id));
    });
    if (!modulesComplete) {
      return NextResponse.json({ error: "Complete every resource in all five modules before taking this assessment." }, { status: 403 });
    }
  }

  const { data: questions, error: questionError } = await admin
    .from("track_questions")
    .select("id, options, correct_index")
    .eq("track_id", track.id)
    .order("sort_order", { ascending: true });
  if (questionError) return NextResponse.json({ error: "Unable to load assessment questions." }, { status: 500 });
  if (!questions || questions.length !== 10 || questions.some((question) =>
    !Array.isArray(question.options) ||
    !question.options.every((option) => typeof option === "string") ||
    question.correct_index < 0 ||
    question.correct_index >= question.options.length
  )) {
    return NextResponse.json({ error: "This track assessment is not configured correctly yet." }, { status: 503 });
  }

  const answerIds = Object.keys(answers);
  if (answerIds.length !== questions.length || questions.some((question) => {
    const answer = answers[question.id];
    return answer === undefined || answer >= question.options.length;
  })) {
    return NextResponse.json({ error: "Answers must match the ten questions in this assessment." }, { status: 400 });
  }

  const score = questions.reduce((total, question) =>
    total + (answers[question.id] === question.correct_index ? 1 : 0), 0);
  const total = questions.length;
  const passed = score / total >= 0.7;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const certificateCode = passed ? createCertificateCode(track.slug) : null;
    const { error: insertError } = await admin.from("quiz_attempts").insert({
      user_id: user.id,
      track_id: track.id,
      score,
      total,
      passed,
      certificate_code: certificateCode,
    });
    if (!insertError) {
      return NextResponse.json({ score, total, passed, certificateCode }, { status: 201 });
    }
    if (!passed || insertError.code !== "23505") {
      return NextResponse.json({ error: "Unable to save your assessment result." }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Could not generate a unique certificate code. Please try again." }, { status: 503 });
}
