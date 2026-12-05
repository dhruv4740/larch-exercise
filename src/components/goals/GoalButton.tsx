"use client";

import { useState, type FormEvent } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { parseAmount } from "@/lib/amount";
import { isValidEmail } from "@/lib/email";
import { pixelLead, track } from "@/lib/tracking";

type GoalButtonProps = {
  label?: string;
  trackId: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** The "Set my goal" button and the popup it opens. Nothing is sent anywhere: this is a demo. */
export function GoalButton({ label = "Set my goal", trackId, variant = "cream", size = "md" }: GoalButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant={variant}
        size={size}
        aria-haspopup="dialog"
        data-track={trackId}
        onClick={() => {
          track("goal_open", { target: trackId });
          setOpen(true);
        }}
      >
        {label}
      </Button>
      {open ? <GoalDialog trackId={trackId} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function reasonFor(error: string): "invalid_amount" | "amount_too_low" | "amount_too_high" {
  if (error.startsWith("Goals start")) return "amount_too_low";
  if (error.startsWith("The most")) return "amount_too_high";
  return "invalid_amount";
}

function GoalDialog({ trackId, onClose }: { trackId: string; onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const [email, setEmail] = useState("");
  const [amountError, setAmountError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [saved, setSaved] = useState<number | null>(null);

  function close() {
    track("goal_close", { target: trackId, saved: saved !== null });
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseAmount(amount);
    const emailOk = isValidEmail(email);
    setAmountError(parsed.ok ? "" : parsed.error);
    setEmailError(emailOk ? "" : "Please enter a valid email address.");
    if (!parsed.ok) {
      track("goal_submit", { target: trackId, valid: false, reason: reasonFor(parsed.error) });
      return;
    }
    if (!emailOk) {
      track("goal_submit", { target: trackId, valid: false, reason: "invalid_email" });
      return;
    }
    track("goal_submit", { target: trackId, valid: true, amount: parsed.value });
    pixelLead(parsed.value, "goals");
    setSaved(parsed.value);
  }

  const field =
    "mt-2 w-full border-0 border-b border-ink-900/25 bg-transparent px-0 py-3 text-lg text-ink-900 outline-none transition-colors placeholder:text-ink-600/50 focus:border-forest-700";

  return (
    <Modal open onClose={() => close()} title={saved !== null ? "You're all set" : "Set your monthly goal"}>
      {saved !== null ? (
        <>
          <p className="text-[15px] leading-relaxed text-ink-600">
            ${saved.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(saved) ? 0 : 2, maximumFractionDigits: 2 })} a
            month. We&apos;ll email you when Goals opens.
          </p>
          <Button className="mt-8" full data-track="goal_done" onClick={() => close()} autoFocus>
            Done
          </Button>
        </>
      ) : (
        <form noValidate onSubmit={handleSubmit}>
          <label htmlFor="goal-amount" className="kicker mt-6 block text-ink-600">
            Monthly amount
          </label>
          <input
            id="goal-amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="$200"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-invalid={amountError ? true : undefined}
            aria-describedby={amountError ? "goal-amount-hint goal-amount-error" : "goal-amount-hint"}
            className={field}
          />
          <p id="goal-amount-hint" className="mt-2 text-[13px] text-ink-600">
            From $25 to $2,000.
          </p>
          {amountError ? (
            <p id="goal-amount-error" role="alert" className="mt-2 flex items-center gap-2 text-sm text-ink-900">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-rust-500" />
              {amountError}
            </p>
          ) : null}
          <label htmlFor="goal-email" className="kicker mt-6 block text-ink-600">
            Email
          </label>
          <input
            id="goal-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "goal-email-error" : undefined}
            className={field}
          />
          {emailError ? (
            <p id="goal-email-error" role="alert" className="mt-2 flex items-center gap-2 text-sm text-ink-900">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-rust-500" />
              {emailError}
            </p>
          ) : null}
          <Button type="submit" className="mt-8" full data-track="goal_save_my_goal">
            Save my goal
          </Button>
        </form>
      )}
    </Modal>
  );
}
