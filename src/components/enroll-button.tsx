"use client";

import { useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import { MagneticButton } from "@/components/motion/magnetic-button";

const CHECKOUT_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme: { color: string };
  modal: { ondismiss: () => void };
  handler: () => void;
};

type RazorpayInstance = { open: () => void };
type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

function loadCheckoutScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = CHECKOUT_SCRIPT;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function EnrollButton({ className = "" }: { className?: string }) {
  const [pending, setPending] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  async function beginCheckout() {
    setPending(true);
    setNotice("");
    setNeedsLogin(false);

    try {
      const scriptLoaded = await loadCheckoutScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error("Razorpay Checkout could not be loaded. Check your connection and try again.");
      }

      const response = await fetch("/api/checkout/create-order", { method: "POST" });
      const text = await response.text();
      const data = (text ? JSON.parse(text) : {}) as {
        error?: string;
        keyId?: string;
        orderId?: string;
        amount?: number;
        currency?: string;
        name?: string;
        email?: string;
        phone?: string | null;
      };

      if (response.status === 401) {
        setNeedsLogin(true);
        setNotice("Sign in or create an account before enrolling.");
        return;
      }
      if (!response.ok || !data.keyId || !data.orderId || !data.amount || !data.currency) {
        throw new Error(data.error ?? "We couldn't start checkout. Please try again.");
      }

      const Razorpay = window.Razorpay;
      if (!Razorpay) throw new Error("Razorpay Checkout could not be loaded. Please try again.");

      const checkout = new Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: data.name ?? "DE Launchpad",
        description: "DE Launchpad enrollment",
        order_id: data.orderId,
        prefill: { email: data.email, contact: data.phone ?? undefined },
        theme: { color: "#a3e635" },
        modal: { ondismiss: () => setCheckoutOpen(false) },
        handler: () => {
          setCheckoutOpen(false);
          setNotice("Payment submitted. Your enrollment will unlock after Razorpay confirms it.");
        },
      });
      trackEvent("checkout_started", {
        order_id: data.orderId,
        amount_paise: data.amount,
        currency: data.currency,
      });
      checkout.open();
      setCheckoutOpen(true);
    } catch (error) {
      setCheckoutOpen(false);
      setNotice(error instanceof Error ? error.message : "Unable to start checkout. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <MagneticButton
        type="button"
        onClick={beginCheckout}
        disabled={pending || checkoutOpen}
        className={className}
      >
        {pending ? "Opening secure checkout…" : checkoutOpen ? "Checkout is open…" : "Enroll for ₹5,000"}
      </MagneticButton>
      {(notice || needsLogin) && (
        <p aria-live="polite" className="max-w-sm text-sm leading-5 text-slate-300">
          {needsLogin ? <>{notice} <Link href="/login?mode=signup" className="font-semibold text-lime-300 underline underline-offset-4">Continue to sign in</Link></> : notice}
        </p>
      )}
    </div>
  );
}
