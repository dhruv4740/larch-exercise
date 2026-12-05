import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";

async function openWaitlist() {
  const user = userEvent.setup();
  render(<WaitlistButton />);
  await user.click(screen.getByRole("button", { name: "Join the waitlist" }));
  const dialog = screen.getByRole("dialog", { name: "Join the waitlist" });
  return { user, dialog };
}

describe("WaitlistButton", () => {
  it("opens the popup and puts the cursor in the email field", async () => {
    const { dialog } = await openWaitlist();
    expect(within(dialog).getByLabelText("Email")).toHaveFocus();
  });

  it("asks again when the email is not valid", async () => {
    const { user, dialog } = await openWaitlist();
    await user.type(within(dialog).getByLabelText("Email"), "sam@");
    await user.click(within(dialog).getByRole("button", { name: "Save my spot" }));

    expect(within(dialog).getByRole("alert")).toHaveTextContent("Please enter a valid email address.");
    expect(screen.getByRole("dialog", { name: "Join the waitlist" })).toBeInTheDocument();
  });

  it("plays a valid email back to the visitor", async () => {
    const { user, dialog } = await openWaitlist();
    await user.type(within(dialog).getByLabelText("Email"), "sam@example.com");
    await user.click(within(dialog).getByRole("button", { name: "Save my spot" }));

    expect(screen.getByRole("dialog", { name: "You're on the list" })).toHaveTextContent("sam@example.com");
  });

  it("closes with Escape and gives focus back to the button", async () => {
    const { user } = await openWaitlist();
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Join the waitlist" })).toHaveFocus();
  });
});
