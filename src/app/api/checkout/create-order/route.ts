import { NextResponse, type NextRequest } from "next/server";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const AMOUNT_PAISE = 500_000;

export async function POST(request: NextRequest) {
  try {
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

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || process.env.SUPABASE_URL?.trim();
    if (!keyId || !keySecret || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "Checkout is not configured yet." }, { status: 503 });
    }
    if (!supabaseUrl || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return NextResponse.json({ error: "Checkout is not configured yet." }, { status: 503 });
    }

    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Sign in to enroll." }, { status: 401 });
    }

    let admin;
    try {
      admin = createAdminClient();
    } catch {
      return NextResponse.json({ error: "Checkout is not configured yet." }, { status: 503 });
    }

    const { data: profileResult, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, has_paid, phone")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 409 });
    }

    let profile = profileResult;
    if (!profile) {
      const fullName = user.user_metadata?.full_name ?? "";
      const phone = typeof user.user_metadata?.phone === "string" ? user.user_metadata.phone : null;
      const { error: upsertError } = await admin.from("profiles").upsert({
        id: user.id,
        email: user.email ?? "",
        full_name: fullName,
        phone,
      });

      if (upsertError) {
        return NextResponse.json({ error: upsertError.message }, { status: 500 });
      }

      profile = { full_name: fullName, has_paid: false, phone };
    }

    if (profile?.has_paid) {
      return NextResponse.json({ error: "This account is already enrolled." }, { status: 409 });
    }

    // Reuse a recent unpaid order so repeated taps do not create multiple live orders.
    const { data: pendingPayment } = await admin
      .from("payments")
      .select("razorpay_order_id, created_at")
      .eq("user_id", user.id)
      .eq("status", "created")
      .not("razorpay_order_id", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const pendingOrderIsRecent = pendingPayment?.created_at
      ? Date.now() - new Date(pendingPayment.created_at).getTime() < 30 * 60 * 1000
      : false;

    if (pendingPayment?.razorpay_order_id && pendingOrderIsRecent) {
      return NextResponse.json({
        keyId,
        orderId: pendingPayment.razorpay_order_id,
        amount: AMOUNT_PAISE,
        currency: "INR",
        name: "DE Launchpad",
        email: user.email,
        phone: profile.phone,
      });
    }

    const receipt = `de-${user.id.slice(0, 8)}-${crypto.randomUUID().slice(0, 8)}`;
    let orderResponse: Response;
    try {
      orderResponse = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: AMOUNT_PAISE,
          currency: "INR",
          receipt,
          notes: { user_id: user.id },
        }),
        cache: "no-store",
      });
    } catch {
      return NextResponse.json({ error: "Razorpay could not be reached. Please try again." }, { status: 502 });
    }

    if (!orderResponse.ok) {
      const errorText = await orderResponse.text();
      const errorData = errorText ? JSON.parse(errorText) as { error?: { description?: string; message?: string } } : {};
      return NextResponse.json(
        { error: errorData.error?.description ?? errorData.error?.message ?? errorText },
        { status: 502 },
      );
    }

    const order = (await orderResponse.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      status?: string;
    };

    if (typeof order.id !== "string" || order.amount !== AMOUNT_PAISE || order.currency !== "INR") {
      return NextResponse.json({ error: "Razorpay returned an invalid order." }, { status: 502 });
    }

    const { error: insertError } = await admin.from("payments").insert({
      user_id: user.id,
      razorpay_order_id: order.id,
      amount_inr: 5_000,
      status: "created",
    });

    if (insertError) {
      return NextResponse.json({ error: "We couldn't save your checkout. Please try again." }, { status: 500 });
    }

    return NextResponse.json({
      keyId,
      orderId: order.id,
      amount: AMOUNT_PAISE,
      currency: "INR",
      name: profile?.full_name || "DE Launchpad",
      email: user.email,
      phone: profile?.phone ?? null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
