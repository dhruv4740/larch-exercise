type SectionHeadingProps = {
  kicker: string;
  title: string;
  /** "light" for cream sections, "dark" for forest sections. */
  tone?: "light" | "dark";
  className?: string;
};

export function SectionHeading({ kicker, title, tone = "light", className = "" }: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div className={className}>
      <p className={`kicker ${dark ? "text-sage-300" : "text-ink-600"}`}>{kicker}</p>
      <h2
        className={`font-display mt-4 text-balance text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.05] ${dark ? "text-cream-50" : "text-ink-900"}`}
      >
        {title}
      </h2>
    </div>
  );
}
