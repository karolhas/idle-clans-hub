import { fireEvent, render, screen } from "@testing-library/react";
import IntentLink from "@/components/ui/IntentLink";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({
    prefetch,
    ...props
  }: React.ComponentProps<"a"> & { prefetch: boolean | null }) => (
    <a data-prefetch={String(prefetch)} {...props} />
  ),
}));

describe("IntentLink", () => {
  it.each([
    ["pointed at", fireEvent.mouseEnter],
    ["focused", fireEvent.focus],
    ["touched", fireEvent.touchStart],
  ])("loads the page in advance only once it is %s", (_, act) => {
    render(<IntentLink href="/market">Market</IntentLink>);
    const link = screen.getByRole("link", { name: "Market" });
    expect(link).toHaveAttribute("data-prefetch", "false");

    act(link);
    expect(link).toHaveAttribute("data-prefetch", "null");
  });
});
