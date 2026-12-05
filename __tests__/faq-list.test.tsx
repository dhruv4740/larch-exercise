import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FaqList } from "@/components/FaqList";

const items = [
  { question: "Do I need a new bank?", answer: "No. Keep the one you have." },
  { question: "Can I pause?", answer: "Yes, anytime." },
];

describe("FaqList", () => {
  it("keeps every answer in the page, hidden until its question is opened", async () => {
    render(<FaqList items={items} />);
    const answer = screen.getByText("No. Keep the one you have.");
    expect(answer).not.toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Do I need a new bank?" }));

    expect(answer).toBeVisible();
    expect(screen.getByRole("button", { name: "Do I need a new bank?" })).toHaveAttribute("aria-expanded", "true");
  });

  it("opens one answer at a time", async () => {
    render(<FaqList items={items} />);
    await userEvent.click(screen.getByRole("button", { name: "Do I need a new bank?" }));
    await userEvent.click(screen.getByRole("button", { name: "Can I pause?" }));

    expect(screen.getByText("Yes, anytime.")).toBeVisible();
    expect(screen.getByText("No. Keep the one you have.")).not.toBeVisible();
  });
});
