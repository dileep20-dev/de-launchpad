"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const RESOURCE_TYPES = ["note", "youtube", "interview_qa"] as const;

async function requireAdmin() {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!configuredEmail) throw new Error("ADMIN_EMAIL is not configured.");

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user?.email || user.email.trim().toLowerCase() !== configuredEmail) {
    throw new Error("Not authorized.");
  }
}

function readResource(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  const trackId = String(formData.get("track_id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const resourceType = String(formData.get("resource_type") ?? "");
  const contentMarkdown = String(formData.get("content_markdown") ?? "").trim();
  const externalUrl = String(formData.get("external_url") ?? "").trim();
  const rawSortOrder = String(formData.get("sort_order") ?? "0").trim();
  const sortOrder = Number(rawSortOrder || "0");
  const rawModuleNumber = String(formData.get("module_number") ?? "1").trim();
  const moduleNumber = Number(rawModuleNumber || "1");

  if (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error("Invalid resource ID.");
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(trackId)) {
    throw new Error("Choose a valid track.");
  }
  if (!title || title.length > 200) throw new Error("Title is required and must be 200 characters or fewer.");
  if (!RESOURCE_TYPES.includes(resourceType as (typeof RESOURCE_TYPES)[number])) throw new Error("Choose a valid resource type.");
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 100_000) throw new Error("Sort order must be a non-negative whole number.");
  if (!Number.isInteger(moduleNumber) || moduleNumber < 1 || moduleNumber > 5) throw new Error("Choose a module from 1 to 5.");
  if (contentMarkdown.length > 100_000) throw new Error("Resource content must be under 100 KB.");

  let normalizedUrl: string | null = null;
  if (resourceType === "youtube") {
    if (!externalUrl || externalUrl.length > 2_000) throw new Error("A YouTube URL is required.");
    let url: URL;
    try {
      url = new URL(externalUrl);
    } catch {
      throw new Error("Enter a valid YouTube URL.");
    }
    if (url.protocol !== "https:" || !["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtu.be"].includes(url.hostname)) {
      throw new Error("Use an HTTPS link from youtube.com or youtu.be.");
    }
    normalizedUrl = url.toString();
  } else if (!contentMarkdown) {
    throw new Error("Add Markdown content for this resource.");
  }

  return {
    id: id || undefined,
    track_id: trackId,
    title,
    resource_type: resourceType as (typeof RESOURCE_TYPES)[number],
    content_markdown: resourceType === "youtube" ? null : contentMarkdown,
    external_url: normalizedUrl,
    sort_order: sortOrder,
    module_number: moduleNumber,
  };
}

export async function saveResource(formData: FormData) {
  await requireAdmin();
  const resource = readResource(formData);
  const admin = createAdminClient();
  const { id, ...values } = resource;
  const result = id
    ? await admin.from("resources").update(values).eq("id", id).select("id").maybeSingle()
    : await admin.from("resources").insert(values).select("id").maybeSingle();

  if (result.error || !result.data) redirect("/admin?status=error");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/[slug]", "page");
  redirect("/admin?status=saved");
}

export async function deleteResource(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/admin?status=error");
  }

  const admin = createAdminClient();
  const { error } = await admin.from("resources").delete().eq("id", id);
  if (error) redirect("/admin?status=error");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/[slug]", "page");
  redirect("/admin?status=deleted");
}
