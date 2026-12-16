import { redirect } from "next/navigation";
import { isAdminEmail } from "@/lib/lms";
import { createClient } from "@/lib/supabase/server";

export async function requirePaidStudent() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, email, has_paid")
    .eq("id", user.id)
    .maybeSingle();

  const isAdmin = isAdminEmail(user.email);
  if (profileError || (profile?.has_paid !== true && !isAdmin)) redirect("/");

  if (!profile) redirect("/");
  return { supabase, user, profile, isAdmin };
}
