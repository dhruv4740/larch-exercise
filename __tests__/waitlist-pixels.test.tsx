import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";
import { logLines, setupTracking } from "./helpers";

let log: jest.SpyInstance;
beforeEach(() => {
  log = setupTracking();
});

async function join(email: string) {
  const user = userEvent.setup();
  render(<WaitlistButton />);
  await user.click(screen.getByRole("button", { name: "Join the waitlist" }));
  const dialog = screen.getByRole("dialog");
  await user.type(within(dialog).getByLabelText("Email"), email);
  await user.click(within(dialog).getByRole("button", { name: "Save my spot" }));
}

describe("waitlist pixels", () => {
  it("fires Lead once on each pixel with value 5", async () => {
    await join("sam@example.com");
    const fbLeads = (window.fbq as jest.Mock).mock.calls.filter((c) => c[1] === "Lead");
    const rdtLeads = (window.rdt as jest.Mock).mock.calls.filter((c) => c[1] === "Lead");
    expect(fbLeads).toHaveLength(1);
    expect(fbLeads[0][0]).toBe("track");
    expect(fbLeads[0][2]).toMatchObject({ value: 5, currency: "USD" });
    expect(fbLeads[0][3]).toEqual({ eventID: expect.any(String) });
    expect(rdtLeads).toHaveLength(1);
    expect(rdtLeads[0][2]).toMatchObject({ value: 5, currency: "USD" });
    expect(JSON.stringify(log.mock.calls)).not.toContain("sam@example.com");
  });

  it("fires nothing for an invalid email", async () => {
    await join("sam@");
    expect(window.fbq).not.toHaveBeenCalled();
    expect(window.rdt).not.toHaveBeenCalled();
  });
});

describe("button names and counts", () => {
  it("names each button and counts repeats", async () => {
    const user = userEvent.setup();
    render(
      <>
        <WaitlistButton trackId="header_join_waitlist" label="A" />
        <WaitlistButton trackId="hero_join_waitlist" label="B" />
        <WaitlistButton trackId="final_join_waitlist" label="C" />
      </>,
    );
    for (const name of ["A", "B", "C"]) await user.click(screen.getByRole("button", { name }));
    const lines = logLines(log).filter((l) => l.startsWith("[track] waitlist_open"));
    expect(lines[0]).toContain("header_join_waitlist");
    expect(lines[1]).toContain("hero_join_waitlist");
    expect(lines[2]).toContain("final_join_waitlist");

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "A" }));
    const again = logLines(log).filter((l) => l.startsWith("[track] waitlist_open header_join_waitlist"));
    expect(again[1]).toContain("count 2");
  });
});
