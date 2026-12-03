"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { maskNgPhone, normalizeNgPhone } from "@/lib/phone";
import { useStoredState } from "@/lib/useStoredState";

/**
 * MOCK sign-in (phone + 6-digit code). Any 6 digits are accepted: there is no backend yet.
 * Signed-out people can browse and fill a basket; the sheet appears at checkout and the basket
 * survives it. `openSignIn(onDone)` runs `onDone` once they're in.
 */
type AuthContextValue = {
  /** 11-digit local number, or null when signed out. */
  phone: string | null;
  signedIn: boolean;
  openSignIn: (onDone?: () => void) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const RESEND_SECONDS = 30;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [phone, setPhone] = useStoredState("bestie.phone");
  const [open, setOpen] = useState(false);
  const onDone = useRef<(() => void) | undefined>(undefined);

  const openSignIn = useCallback((cb?: () => void) => {
    onDone.current = cb;
    setOpen(true);
  }, []);
  const signOut = useCallback(() => setPhone(null), [setPhone]);

  const value = useMemo(() => ({ phone, signedIn: phone !== null, openSignIn, signOut }), [phone, openSignIn, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {children}
      <SignInSheet
        open={open}
        onClose={() => setOpen(false)}
        onSignedIn={(p) => {
          setPhone(p);
          setOpen(false);
          const cb = onDone.current;
          onDone.current = undefined;
          // Let the sheet close first, then continue (e.g. open the payment sheet).
          if (cb) setTimeout(cb, 250);
        }}
      />
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

function SignInSheet({ open, onClose, onSignedIn }: { open: boolean; onClose: () => void; onSignedIn: (phone: string) => void }) {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [raw, setRaw] = useState("");
  const [code, setCode] = useState("");
  const [touched, setTouched] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const phone = normalizeNgPhone(raw);

  // Fresh sheet every time it opens.
  useEffect(() => {
    if (!open) return;
    /* eslint-disable react-hooks/set-state-in-effect -- reset form state when the sheet opens */
    setStep("phone");
    setRaw("");
    setCode("");
    setTouched(false);
    setWrong(false);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [open]);

  // Resend countdown
  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  function sendCode() {
    setTouched(true);
    if (!phone) return;
    setStep("code");
    setCode("");
    setWrong(false);
    setSeconds(RESEND_SECONDS);
  }

  function verify(next: string) {
    setCode(next);
    setWrong(false);
    if (next.length === 6 && phone) {
      // MOCK: any 6 digits work. The real check happens on the server.
      onSignedIn(phone);
    }
  }

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Sign in to order"
      footer={
        step === "phone" ? (
          <Button fullWidth size="lg" onClick={sendCode}>
            Send code
          </Button>
        ) : (
          <div className="flex items-center justify-between gap-3 text-sm">
            <button
              type="button"
              onClick={() => setStep("phone")}
              className="rounded-control px-1 py-2 font-bold text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              Change number
            </button>
            {seconds > 0 ? (
              <span className="text-ink-muted tabular-nums">Resend code in {seconds}s</span>
            ) : (
              <button
                type="button"
                onClick={() => setSeconds(RESEND_SECONDS)}
                className="rounded-control px-1 py-2 font-bold text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600"
              >
                Resend code
              </button>
            )}
          </div>
        )
      }
    >
      {step === "phone" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendCode();
          }}
          className="flex flex-col gap-2"
        >
          <p className="text-sm text-ink-muted">Enter your phone number. We&apos;ll text you a 6-digit code. Your basket is kept.</p>
          <label htmlFor="signin-phone" className="mt-2 text-sm font-semibold text-ink">
            Phone number
          </label>
          <div
            className={`flex h-13 items-center gap-2 rounded-control border bg-white px-3 focus-within:border-primary-600 ${
              touched && !phone ? "border-warning-700" : "border-neutral-300"
            }`}
          >
            <span aria-hidden className="shrink-0 border-r border-neutral-300 pr-2.5 text-base font-bold text-ink-muted">
              +234
            </span>
            <input
              id="signin-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              autoFocus
              placeholder="803 123 4567"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              aria-invalid={touched && !phone ? true : undefined}
              aria-describedby={touched && !phone ? "signin-phone-error" : undefined}
              className="min-w-0 flex-1 bg-transparent text-lg font-bold tabular-nums text-ink placeholder:font-medium placeholder:text-neutral-400 focus:outline-none"
            />
          </div>
          {touched && !phone && (
            <p id="signin-phone-error" className="text-xs font-semibold text-warning-700">
              Enter a valid Nigerian mobile number, like 0803 123 4567.
            </p>
          )}
        </form>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-ink-muted">
            We sent a 6-digit code to <span className="font-bold text-ink">{phone ? maskNgPhone(phone) : ""}</span>.
          </p>
          <label htmlFor="signin-code" className="mt-2 text-sm font-semibold text-ink">
            Code
          </label>
          <input
            id="signin-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            placeholder="······"
            value={code}
            onChange={(e) => verify(e.target.value.replace(/\D/g, "").slice(0, 6))}
            aria-invalid={wrong ? true : undefined}
            className="h-13 rounded-control border border-neutral-300 bg-white px-3 text-center text-2xl font-extrabold tracking-[0.5em] tabular-nums text-ink placeholder:font-medium placeholder:text-neutral-400 focus:border-primary-600 focus:outline-none"
          />
          <p className="text-xs text-ink-muted">Demo mode: any 6 digits work.</p>
        </div>
      )}
    </BottomSheet>
  );
}
