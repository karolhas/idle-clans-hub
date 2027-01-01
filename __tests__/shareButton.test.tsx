import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ShareButton from "@/components/profile/ShareButton";

const open = async () => {
  const user = userEvent.setup();
  render(<ShareButton type="player" name="Ann" />);
  await user.click(screen.getByRole("button", { name: "Share" }));
  await screen.findByRole("dialog", { name: "Share Ann" });
  return user;
};

describe("ShareButton", () => {
  it("shows the card and the link in the chosen theme", async () => {
    const user = await open();
    expect(screen.getByLabelText("Link")).toHaveValue(
      "https://idleclanshub.vercel.app/player/Ann"
    );

    await user.click(screen.getByRole("radio", { name: "Godlike" }));
    expect(screen.getByLabelText("Link")).toHaveValue(
      "https://idleclanshub.vercel.app/player/Ann/godlike"
    );
    expect(screen.getByAltText("Card of Ann")).toHaveAttribute(
      "src",
      "/cards/player/Ann/godlike"
    );
  });

  it("copies the link", async () => {
    const user = await open();
    await user.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(async () =>
      expect(await navigator.clipboard.readText()).toBe(
        "https://idleclanshub.vercel.app/player/Ann"
      )
    );
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });
});
