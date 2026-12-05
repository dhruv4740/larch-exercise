import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LandingPageTemplate } from "@/components/landing/LandingPageTemplate";
import { generateMetadata } from "@/app/lp/[slug]/page";
import LandingPageRoute from "@/app/lp/[slug]/page";
import { getLandingPage } from "@/lib/landing-pages";
import { setupTracking } from "./helpers";

beforeEach(() => {
  setupTracking();
});

const page = getLandingPage("goals")!;
const leads = (fn: unknown) => (fn as jest.Mock).mock.calls.filter((c) => c[1] === "Lead");

async function openGoal() {
  const user = userEvent.setup();
  render(<LandingPageTemplate page={page} />);
  await user.click(screen.getAllByRole("button", { name: "Set my goal" })[0]);
  return { user, dialog: screen.getByRole("dialog", { name: "Set your monthly goal" }) };
}

describe("goals page", () => {
  it("has the main heading", () => {
    render(<LandingPageTemplate page={page} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Pick a number. We'll save it.");
  });

  it("saves a valid goal and fires both pixels with the typed amount", async () => {
    const { user, dialog } = await openGoal();
    await user.type(within(dialog).getByLabelText("Monthly amount"), "$1,500");
    await user.type(within(dialog).getByLabelText("Email"), "sam@example.com");
    await user.click(within(dialog).getByRole("button", { name: "Save my goal" }));
    expect(leads(window.fbq)).toHaveLength(1);
    expect(leads(window.fbq)[0][2]).toMatchObject({ value: 1500, currency: "USD" });
    expect(leads(window.rdt)).toHaveLength(1);
    expect(leads(window.rdt)[0][2]).toMatchObject({ value: 1500 });
    const done = screen.getByRole("dialog", { name: "You're all set" });
    expect(done).toHaveTextContent("$1,500 a month");
  });

  it("rejects a bad amount without firing pixels", async () => {
    const { user, dialog } = await openGoal();
    await user.type(within(dialog).getByLabelText("Monthly amount"), "abc");
    await user.type(within(dialog).getByLabelText("Email"), "sam@example.com");
    await user.click(within(dialog).getByRole("button", { name: "Save my goal" }));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Please enter an amount in dollars, like 200.");
    expect(window.fbq).not.toHaveBeenCalled();
    expect(window.rdt).not.toHaveBeenCalled();
  });
});

describe("goals route", () => {
  it("has SEO metadata", async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ slug: "goals" }) } as never);
    expect(meta.title).toBe(page.seo.title);
    expect(meta.description).toBe(page.seo.description);
    expect(meta.alternates?.canonical).toBe("/lp/goals");
  });

  it("renders FAQPage structured data", async () => {
    const ui = await LandingPageRoute({ params: Promise.resolve({ slug: "goals" }) } as never);
    const { container } = render(ui);
    const json = Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map((s) => s.textContent ?? "");
    expect(json.some((j) => j.includes('"FAQPage"'))).toBe(true);
    expect(json.some((j) => j.includes('"BreadcrumbList"'))).toBe(true);
  });
});
