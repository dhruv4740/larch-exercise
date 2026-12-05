/** The Larch mark: a tuft of larch needles. */
export function LarchMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M12 21.5V12" />
      <path d="M12 12L4.5 6.5M12 12L7.5 4M12 12V2.5M12 12l4.5-8M12 12l7.5-5.5" />
    </svg>
  );
}
