"use client";

import { useState, type FormEvent } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { isValidEmail } from "@/lib/email";
import { pixelLead, track } from "@/lib/tracking";

type WaitlistButtonProps = {
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Unique name for this button in tracking. */
  trackId?: string;
};

/** The "Join the waitlist" button and the popup it opens. Nothing is sent anywhere: this is a demo. */
export function WaitlistButton({ label = "Join the waitlist", variant = "cream", size = "md", trackId = "join_waitlist" }: WaitlistButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} size={size} aria-haspopup="dialog" data-track={trackId} onClick={() => { track("waitlist_open", { target: trackId }); setOpen(true); }}>
        {label}
      </Button>
      {open ? <WaitlistDialog trackId={trackId} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function WaitlistDialog({ onClose, trackId }: { onClose: () => void; trackId: string }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [joined, setJoined] = useState<string | null>(null);

  function close(how: string) {
    track("waitlist_close", { target: trackId, how, joined: joined !== null });
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email)) {
      track("waitlist_submit", { target: trackId, valid: false, reason: "invalid_email" });
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    track("waitlist_submit", { target: trackId, valid: true });
    pixelLead(5, "waitlist");
    setJoined(email.trim());
  }

  return (
    <Modal open onClose={(reason) => close(reason ?? "close_button")} title={joined ? "You're on the list" : "Join the waitlist"}>
      {joined ? (
        <>
          <p className="text-[15px] leading-relaxed text-ink-600">
            We&apos;ll email <span className="font-medium text-ink-900">{joined}</span> when Larch opens.
          </p>
          {/* The form is gone, so put focus on the only action left. */}
          <Button className="mt-8" full data-track="waitlist_done" onClick={() => close("done")} autoFocus>
            Done
          </Button>
        </>
      ) : (
        <form noValidate onSubmit={handleSubmit}>
          <p className="text-[15px] leading-relaxed text-ink-600">Be first to try Larch when it opens.</p>
          <label htmlFor="waitlist-email" className="kicker mt-8 block text-ink-600">
            Email
          </label>
          <input
            id="waitlist-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "waitlist-email-error" : undefined}
            className="mt-2 w-full border-0 border-b border-ink-900/25 bg-transparent px-0 py-3 text-lg text-ink-900 outline-none transition-colors placeholder:text-ink-600/50 focus:border-forest-700"
          />
          {error ? (
            <p id="waitlist-email-error" role="alert" className="mt-2 flex items-center gap-2 text-sm text-ink-900">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-rust-500" />
              {error}
            </p>
          ) : null}
          <Button type="submit" className="mt-8" full data-track="waitlist_save_my_spot">
            Save my spot
          </Button>
          <p className="mt-3 text-center text-[13px] text-ink-600">We&apos;ll only email you about the launch.</p>
        </form>
      )}
    </Modal>
  );
}
