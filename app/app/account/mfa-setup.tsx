"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function MfaSetup({ enrolled }: { enrolled: boolean }) {
  const [qr, setQr] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [done, setDone] = useState(enrolled);

  async function startEnroll() {
    setStatus(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp" });
    if (error) {
      setStatus(error.message);
      return;
    }
    setQr(data.totp.qr_code);
    setFactorId(data.id);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    const supabase = createClient();
    const challenge = await supabase.auth.mfa.challenge({ factorId });
    if (challenge.error) {
      setStatus(challenge.error.message);
      return;
    }
    const verifyRes = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.data.id,
      code,
    });
    if (verifyRes.error) {
      setStatus(verifyRes.error.message);
      return;
    }
    setDone(true);
    setQr(null);
  }

  if (done) {
    return (
      <p className="text-moss">
        Two-factor authentication is on for this account.
      </p>
    );
  }

  return (
    <div>
      <p className="text-muted text-sm leading-relaxed">
        Add a second factor with any authenticator app. Recommended for everyone, and
        expected for stewards before doing moderation work.
      </p>
      {!qr && (
        <button
          onClick={startEnroll}
          className="mt-3 rounded-md border border-line px-4 py-2 hover:border-ember"
        >
          Set up two-factor authentication
        </button>
      )}
      {qr && (
        <form onSubmit={verify} className="mt-4 flex flex-col gap-3 max-w-sm">
          {/* Supabase returns the QR as an SVG data URI */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code to scan with your authenticator app" width={176} height={176} className="bg-white p-2 rounded-md" />
          <label htmlFor="totp-code" className="font-medium">
            Enter the 6-digit code from your app
          </label>
          <input
            id="totp-code"
            inputMode="numeric"
            pattern="[0-9]{6}"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="rounded-md border border-line bg-surface px-3 py-2"
          />
          <button type="submit" className="self-start rounded-md bg-ember-deep text-white px-4 py-2 hover:opacity-90">
            Verify and enable
          </button>
        </form>
      )}
      {status && (
        <p role="alert" className="mt-2 text-ember-deep">
          {status}
        </p>
      )}
    </div>
  );
}
