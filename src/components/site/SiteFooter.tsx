import Link from "next/link";
import { LarchMark } from "@/components/site/LarchMark";
import { site } from "@/config/site";

const LINKS = [
  { href: "/", label: "Home", track: "footer_home" },
  { href: "/#how-it-works", label: "How it works", track: "footer_how_it_works" },
  { href: "/lp/goals", label: "Monthly savings goals", track: "footer_goals" },
  { href: "/lp/students", label: "For students", track: "footer_for_students" },
  { href: "/#faq", label: "FAQ", track: "footer_faq" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-forest-950 text-cream-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.3fr_1fr]">
        <div>
          <Link href="/" data-track="logo_footer" aria-label="Larch home" className="inline-flex items-center gap-2">
            <LarchMark className="h-6 w-6 text-sage-300" />
            <span className="font-display text-[26px] leading-none text-cream-50">larch</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm text-mist-400">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-3 text-sm text-cream-100/75">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} data-track={link.track} className="transition-colors hover:text-cream-50">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-cream-100/10">
        {/* Keep this note. Larch must never be mistaken for a real product. */}
        <p className="mx-auto max-w-6xl px-6 py-6 text-xs leading-relaxed text-mist-400">
          Larch is a made-up company created for a hiring exercise. It is not a real financial product, and nothing on
          this site is an offer of any service. © {year} Larch.
        </p>
      </div>
    </footer>
  );
}
