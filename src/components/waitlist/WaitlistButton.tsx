"use client";

import { useState, type FormEvent } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { isValidEmail } from "@/lib/email";

type WaitlistButtonProps = {
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** The "Join the waitlist" button and the popup it opens. Nothing is sent anywhere: this is a demo. */
export function WaitlistButton({ label = "Join the waitlist", variant = "cream", size = "md" }: WaitlistButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} size={size} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {label}
      </Button>
      {open ? <WaitlistDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function WaitlistDialog({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [joined, setJoined] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setJoined(email.trim());
  }

  return (
    <Modal open onClose={onClose} title={joined ? "You're on the list" : "Join the waitlist"}>
      {joined ? (
        <>
          <p className="text-[15px] leading-relaxed text-ink-600">
            We&apos;ll email <span className="font-medium text-ink-900">{joined}</span> when Larch opens.
          </p>
          {/* The form is gone, so put focus on the only action left. */}
          <Button className="mt-8" full onClick={onClose} autoFocus>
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
          <Button type="submit" className="mt-8" full>
            Save my spot
          </Button>
          <p className="mt-3 text-center text-[13px] text-ink-600">We&apos;ll only email you about the launch.</p>
        </form>
      )}
    </Modal>
  );
}
