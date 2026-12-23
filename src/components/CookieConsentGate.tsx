"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, ShieldCheck, Lock, Ban, ArrowRight } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";

type ConsentStatus = "loading" | "pending" | "accepted" | "rejected";

interface StoredConsent {
  status: "accepted" | "rejected";
  userId: string | null;
}

const CONSENT_STORAGE_KEY = "amalda_cookie_consent_session_v2";
const CONSENT_COOKIE_NAME = "amalda_cookie_consent";
const CONSENT_EVENT = "amalda:consent-change";
const EXEMPT_ROUTES = ["/privacy", "/terms", "/disclaimer"];
const GA_MEASUREMENT_ID = "G-T57YYP2JR3";
const GTM_CONTAINER_ID = "GTM-W4CZ54LL";

function getSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

function subscribe(callback: () => void) {
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function readStoredConsent(): StoredConsent | null {
  try {
    const raw = window.sessionStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.status === "accepted" || parsed.status === "rejected") {
      return {
        status: parsed.status,
        userId: typeof parsed.userId === "string" ? parsed.userId : null,
      };
    }
  } catch {
    // Ignore malformed or restricted storage
  }
  return null;
}

function getClientSnapshot(): ConsentStatus {
  const stored = readStoredConsent();
  return stored ? stored.status : "pending";
}

function getServerSnapshot(): ConsentStatus {
  return "loading";
}

function persistConsent(status: "accepted" | "rejected", userId: string | null = null) {
  try {
    const payload: StoredConsent = { status, userId };
    window.sessionStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
    const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_COOKIE_NAME}=${status}; Path=/; SameSite=Lax${secureFlag}`;
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

function resetConsentToPending() {
  try {
    window.sessionStorage.removeItem(CONSENT_STORAGE_KEY);
    document.cookie = `${CONSENT_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export default function CookieConsentGate() {
  const pathname = usePathname();
  const status = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    let cancelled = false;
    const supabase = getSupabaseBrowserClient();

    const syncUserConsent = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (cancelled) return;

        const currentUserId = user?.id ?? null;
        const stored = readStoredConsent();
        if (!stored) return;

        if (stored.userId && !currentUserId) {
          resetConsentToPending();
          return;
        }

        if (stored.userId && currentUserId && stored.userId !== currentUserId) {
          resetConsentToPending();
          return;
        }

        if (!stored.userId && currentUserId && stored.status === "accepted") {
          persistConsent("accepted", currentUserId);
        }
      } catch {
        // Keep current consent state if auth check fails transiently
      }
    };

    syncUserConsent();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, session: Session | null) => {
      if (event === "SIGNED_OUT") {
        resetConsentToPending();
        return;
      }

      if (event === "SIGNED_IN") {
        const newUserId = session?.user?.id ?? null;
        const stored = readStoredConsent();
        if (!stored) return;

        if (stored.userId && newUserId && stored.userId !== newUserId) {
          resetConsentToPending();
        } else if (!stored.userId && newUserId && stored.status === "accepted") {
          persistConsent("accepted", newUserId);
        }
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [pathname]);

  // Load GA4 & GTM strictly after explicit user consent (Audit 12.2)
  useEffect(() => {
    if (status !== "accepted") return;
    if (document.getElementById("amalda-ga4-script")) return;

    const w = window as unknown as {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    const gtmScript = document.createElement("script");
    gtmScript.id = "amalda-gtm-script";
    gtmScript.async = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`;
    document.head.appendChild(gtmScript);

    const gaScript = document.createElement("script");
    gaScript.id = "amalda-ga4-script";
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(gaScript);

    const gtag = (...args: unknown[]) => {
      w.dataLayer!.push(args);
    };
    w.gtag = gtag;
    gtag("js", new Date());
    gtag("config", GA_MEASUREMENT_ID, { anonymize_ip: true });
  }, [status]);

  const handleAccept = async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      persistConsent("accepted", user?.id ?? null);
    } catch {
      persistConsent("accepted", null);
    }
  };

  const isExemptRoute = EXEMPT_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const shouldBlock = !isExemptRoute && (status === "pending" || status === "rejected");

  useEffect(() => {
    if (!shouldBlock) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [shouldBlock]);

  if (!shouldBlock) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="amalda-consent-title"
      className="fixed inset-0 z-[9999] bg-[#080808]/85 flex items-start sm:items-center justify-center p-3 pt-3 sm:p-6 overflow-y-auto overscroll-contain"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg flex flex-col bg-[#FFFFFF] border border-[#000000] shadow-2xl overflow-hidden"
      >
        {/* Top Brand Bar */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 bg-[#FAFAFA] border-b border-[#E5E5EA] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-6 w-6 bg-[#000000] flex items-center justify-center shrink-0">
              <Scale className="h-3 w-3 text-[#FFFFFF]" strokeWidth={2} />
            </div>
            <span className="font-bold text-xs tracking-tight text-[#000000] truncate">
              AMALDA LEGAL
            </span>
          </div>
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#666666] shrink-0">
            {status === "rejected" ? "Access Restricted" : "Consent Required"}
          </span>
        </div>

        {/* Content */}
        {status === "rejected" ? (
          <div className="p-4 sm:p-7">
            <div className="h-9 w-9 sm:h-10 sm:w-10 bg-[#F4F4F6] border border-[#D1D1D6] flex items-center justify-center mb-3 sm:mb-4">
              <Ban className="w-4 h-4 sm:w-5 sm:h-5 text-[#000000]" />
            </div>

            <h2
              id="amalda-consent-title"
              className="text-lg sm:text-2xl font-light text-[#000000] tracking-tight mb-1.5 sm:mb-2"
            >
              Access <span className="font-bold">declined.</span>
            </h2>

            <p className="text-xs sm:text-sm text-[#666666] leading-relaxed mb-4 sm:mb-6">
              Essential cookies and acceptance of our Terms of Service are required to use AMALDA
              Legal. Because you declined, access to the platform is restricted.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleAccept}
                className="flex-1 min-h-[44px] bg-[#000000] hover:bg-[#262626] active:bg-[#1A1A1A] text-[#FFFFFF] px-5 py-3 text-[10px] font-bold uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Accept &amp; Enter</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={resetConsentToPending}
                className="sm:w-auto min-h-[44px] bg-[#FFFFFF] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] border border-[#D1D1D6] hover:border-[#000000] text-[#000000] px-5 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
              >
                Review Notice
              </button>
            </div>

            <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-[#EBEBEF] flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#666666]">
              <Link
                href="/terms"
                prefetch={false}
                className="hover:text-[#000000] underline underline-offset-4"
              >
                Terms of Service
              </Link>
              <Link
                href="/privacy"
                prefetch={false}
                className="hover:text-[#000000] underline underline-offset-4"
              >
                Privacy Policy
              </Link>
              <Link
                href="/disclaimer"
                prefetch={false}
                className="hover:text-[#000000] underline underline-offset-4"
              >
                Legal Disclaimer
              </Link>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-7">
            <h2
              id="amalda-consent-title"
              className="text-lg sm:text-2xl font-light text-[#000000] tracking-tight mb-1.5 sm:mb-2"
            >
              Cookies &amp; <span className="font-bold">Terms of Use.</span>
            </h2>

            <p className="text-xs sm:text-sm text-[#666666] leading-relaxed mb-3.5 sm:mb-5">
              AMALDA Legal uses essential cookies to keep your account signed in, protect your
              private workspace, and remember your review settings. Please accept to continue.
            </p>

            <div className="border border-[#E5E5EA] divide-y divide-[#E5E5EA] mb-3.5 sm:mb-5 bg-[#FAFAFA]">
              <div className="p-2.5 sm:p-3.5 flex items-start gap-2.5 sm:gap-3">
                <Lock className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#000000]">
                    Essential Session &amp; Security
                  </p>
                  <p className="text-[11px] text-[#666666] mt-0.5 leading-snug sm:leading-relaxed">
                    Required for secure authentication, account isolation, and protecting your
                    uploaded contracts.
                  </p>
                </div>
              </div>
              <div className="p-2.5 sm:p-3.5 flex items-start gap-2.5 sm:gap-3">
                <ShieldCheck className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#000000]">
                    No Advertising or Tracking
                  </p>
                  <p className="text-[11px] text-[#666666] mt-0.5 leading-snug sm:leading-relaxed">
                    We do not sell your data, run third-party ad trackers, or use your documents to
                    train models.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[#666666] leading-relaxed mb-3.5 sm:mb-5">
              By clicking <strong className="text-[#000000]">Accept &amp; Continue</strong>, you
              agree to our{" "}
              <Link
                href="/terms"
                prefetch={false}
                className="text-[#000000] font-semibold underline underline-offset-4 hover:opacity-70"
              >
                Terms of Service
              </Link>
              ,{" "}
              <Link
                href="/privacy"
                prefetch={false}
                className="text-[#000000] font-semibold underline underline-offset-4 hover:opacity-70"
              >
                Privacy Policy
              </Link>
              , and{" "}
              <Link
                href="/disclaimer"
                prefetch={false}
                className="text-[#000000] font-semibold underline underline-offset-4 hover:opacity-70"
              >
                Legal Disclaimer
              </Link>
              .
            </p>

            <div className="flex flex-col-reverse sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => persistConsent("rejected", null)}
                className="sm:w-auto min-h-[44px] bg-[#FFFFFF] hover:bg-[#F4F4F6] active:bg-[#EBEBEF] border border-[#D1D1D6] hover:border-[#000000] text-[#000000] px-5 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={handleAccept}
                className="flex-1 min-h-[44px] bg-[#000000] hover:bg-[#262626] active:bg-[#1A1A1A] text-[#FFFFFF] px-5 py-3 text-[10px] font-bold uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Accept &amp; Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
