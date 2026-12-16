import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendAmplitudeServerEvent } from "@/lib/analytics-server";

export const runtime = "nodejs";

const AMOUNT_PAISE = 500_000;

function hasValidSignature(rawBody: string, signature: string, secret: string) {
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("x-razorpay-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing webhook signature." }, { status: 400 });
  }

  const rawBody = await request.text();
  if (!hasValidSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: {
    event?: unknown;
    payload?: { payment?: { entity?: Record<string, unknown> } };
  };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  // Only grant enrollment for a confirmed capture. Other signed events are acknowledged.
  if (event.event !== "payment.captured" && event.event !== "order.paid") {
    return NextResponse.json({ received: true });
  }

  const payment = event.payload?.payment?.entity;
  const orderId = payment?.order_id;
  const paymentId = payment?.id;
  if (
    payment?.status !== "captured" ||
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    payment.amount !== AMOUNT_PAISE ||
    payment.currency !== "INR"
  ) {
    return NextResponse.json({ error: "Payment does not match the enrollment order." }, { status: 400 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  // Require an order created and persisted by our authenticated checkout endpoint.
  const { data: checkout, error: lookupError } = await admin
    .from("payments")
    .select("user_id, amount_inr")
    .eq("razorpay_order_id", orderId)
    .maybeSingle();

  if (lookupError) {
    return NextResponse.json({ error: "Could not verify the checkout order." }, { status: 500 });
  }
  if (!checkout) {
    return NextResponse.json({ received: true, ignored: true });
  }
  if (checkout.amount_inr !== 5_000) {
    return NextResponse.json({ error: "Stored checkout amount is invalid." }, { status: 400 });
  }

  const { data: updatedPayment, error: paymentUpdateError } = await admin
    .from("payments")
    .upsert({
      user_id: checkout.user_id,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      amount_inr: 5_000,
      status: "captured",
    }, { onConflict: "razorpay_order_id" })
    .select("id")
    .maybeSingle();

  if (paymentUpdateError || !updatedPayment) {
    return NextResponse.json({ error: "Could not record the captured payment." }, { status: 500 });
  }

  const { data: updatedProfile, error: profileUpdateError } = await admin
    .from("profiles")
    .update({ has_paid: true })
    .eq("id", checkout.user_id)
    .select("id, email")
    .maybeSingle();

  if (profileUpdateError || !updatedProfile) {
    // Return a retryable failure: Razorpay retries delivery, and the update is idempotent.
    return NextResponse.json({ error: "Could not unlock the paid profile." }, { status: 500 });
  }

  const paymentProperties = {
    order_id: orderId,
    razorpay_payment_id: paymentId,
    amount_inr: 5_000,
    currency: "INR",
  };
  const { error: analyticsError } = await admin.from("analytics_events").insert({
    user_id: checkout.user_id,
    event_name: "payment_succeeded",
    properties: paymentProperties,
  });

  if (analyticsError && analyticsError.code !== "23505") {
    // Keep retryable failures visible; duplicate payment events are handled idempotently.
    return NextResponse.json({ error: "Could not record payment analytics." }, { status: 500 });
  }
  if (!analyticsError) {
    void sendAmplitudeServerEvent("payment_succeeded", checkout.user_id, paymentProperties, updatedProfile.email);
  }

  return NextResponse.json({ received: true });
}
