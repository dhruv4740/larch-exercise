import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "cream" | "forest" | "ghost";
export type ButtonSize = "md" | "sm";

type StyleProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Stretch to the full width of the parent. */
  full?: boolean;
};

const BASE =
  "inline-flex select-none items-center justify-center gap-2 rounded-full font-medium transition-[background-color,color,transform] duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200 disabled:pointer-events-none disabled:opacity-50";

const VARIANTS: Record<ButtonVariant, string> = {
  cream: "bg-cream-100 text-forest-900 hover:bg-cream-50",
  forest: "bg-forest-700 text-cream-50 hover:bg-forest-800",
  ghost: "border border-current/25 hover:bg-current/10",
};

const SIZES: Record<ButtonSize, string> = {
  md: "h-13 px-7 text-[15px]",
  sm: "h-10 px-5 text-sm",
};

export function buttonClasses(
  { variant = "forest", size = "md", full = false }: StyleProps = {},
  extra = "",
): string {
  return [BASE, VARIANTS[variant], SIZES[size], full ? "w-full" : "", extra]
    .filter(Boolean)
    .join(" ");
}

/** A pill button. Defaults to type="button" so it never submits a form by accident. */
export function Button({
  variant,
  size,
  full,
  className,
  type = "button",
  ...props
}: StyleProps & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, full }, className)}
      {...props}
    />
  );
}

/** A link that looks like a pill button. */
export function ButtonLink({
  variant,
  size,
  full,
  className,
  ...props
}: StyleProps & ComponentProps<typeof Link>) {
  return <Link className={buttonClasses({ variant, size, full }, className)} {...props} />;
}
