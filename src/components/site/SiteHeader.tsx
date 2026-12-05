import Link from "next/link";
import { LarchMark } from "@/components/site/LarchMark";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";

const LINKS = [
  { href: "/#how-it-works", label: "How it works", track: "nav_how_it_works" },
  { href: "/lp/students", label: "For students", track: "nav_for_students" },
  { href: "/#faq", label: "FAQ", track: "nav_faq" },
];

/** The top bar. It sits over each page's dark hero. */
export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <nav aria-label="Main" className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-6 px-6 text-cream-100">
        <Link href="/" data-track="logo_header" aria-label="Larch home" className="flex items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-200">
          <LarchMark className="h-6 w-6 text-sage-300" />
          <span className="font-display text-[26px] leading-none text-cream-50">larch</span>
        </Link>
        <ul className="hidden items-center gap-8 text-sm text-cream-100/75 md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} data-track={link.track} className="transition-colors hover:text-cream-50">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <WaitlistButton size="sm" variant="cream" trackId="header_join_waitlist" />
      </nav>
    </header>
  );
}
