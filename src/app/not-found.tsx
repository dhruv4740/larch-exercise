import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="bg-forest-900 text-cream-100">
      <div className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-center justify-center px-6 pb-16 pt-28 text-center">
        <p className="kicker text-sage-300">404</p>
        <h1 className="font-display mt-4 text-5xl text-cream-50">This page wandered off.</h1>
        <p className="mt-4 text-cream-100/70">The link may be old, or the page never existed.</p>
        <ButtonLink href="/" variant="cream" className="mt-8">
          Back to home
        </ButtonLink>
      </div>
    </section>
  );
}
