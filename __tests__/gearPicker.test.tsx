import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import GearPicker from "@/components/calculator/GearPicker";
import type { Loadout } from "@/types/combat.types";
import { getItem } from "@/utils/gamedata/items";

beforeAll(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  // Used by the tooltips, missing in jsdom
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

function Picker({
  worn = {},
  toolbeltTier = 7,
}: {
  worn?: Loadout;
  toolbeltTier?: number;
}) {
  const [loadout, setLoadout] = useState<Loadout>(worn);
  const [tool, setTool] = useState<number>();
  return (
    <GearPicker
      loadout={loadout}
      worn={worn}
      onChange={setLoadout}
      tool={tool}
      onToolChange={setTool}
      toolbeltTier={toolbeltTier}
    />
  );
}

const slot = (name: string) => screen.getByRole("button", { name });

describe("GearPicker", () => {
  it("finds an item by name and wears it", () => {
    render(<Picker />);
    fireEvent.click(slot("Helmet: Empty"));
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "cita" },
    });
    expect(screen.getAllByRole("option", { name: /Helmet|Hat/ })).toHaveLength(1);
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });

    expect(screen.queryByRole("listbox")).toBeNull();
    expect(slot("Helmet: Citadel Helmet")).toHaveFocus();
  });

  it("empties a slot", () => {
    render(<Picker />);
    fireEvent.click(slot("Helmet: Empty"));
    fireEvent.click(screen.getByRole("option", { name: "Citadel Helmet" }));
    fireEvent.click(slot("Helmet: Citadel Helmet"));
    fireEvent.click(screen.getByRole("option", { name: /Empty/ }));
    expect(slot("Helmet: Empty")).toBeInTheDocument();
  });

  it("locks the left hand with a two-handed weapon", () => {
    render(<Picker />);
    fireEvent.click(slot("Right Hand: Empty"));
    fireEvent.click(screen.getByRole("option", { name: "Otherworldly Bow" }));
    expect(slot("Left Hand: Two-handed weapon")).toBeDisabled();
  });

  it("collapses a weapon group until something is searched", () => {
    render(<Picker />);
    fireEvent.click(slot("Right Hand: Empty"));
    const bow = { name: "Otherworldly Bow" };
    fireEvent.click(screen.getByRole("option", { name: /^Archery, \d+ items$/ }));
    expect(screen.queryByRole("option", bow)).toBeNull();

    // Stays collapsed when opened again
    fireEvent.click(slot("Right Hand: Empty"));
    fireEvent.click(slot("Right Hand: Empty"));
    expect(screen.queryByRole("option", bow)).toBeNull();

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "otherworldly bow" },
    });
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(slot("Right Hand: Otherworldly Bow")).toBeInTheDocument();
  });

  it("offers a worn skilling item again after it was swapped", () => {
    render(<Picker worn={{ head: 676 }} />);
    const hat = getItem(676)!.name;
    fireEvent.click(slot(`Helmet: ${hat}`));
    fireEvent.click(screen.getByRole("option", { name: "Citadel Helmet" }));
    fireEvent.click(slot("Helmet: Citadel Helmet"));
    fireEvent.click(screen.getByRole("option", { name: hat }));
    expect(slot(`Helmet: ${hat}`)).toBeInTheDocument();
  });

  it("keeps a second tool in the inventory once the toolbelt allows it", () => {
    const { unmount } = render(<Picker toolbeltTier={2} />);
    fireEvent.click(slot("Inventory tool: Empty"));
    const option = (name: string) => screen.queryByRole("option", { name });
    expect(option("Godlike Rake")).toBeNull();
    fireEvent.click(option("Godlike Pickaxe")!);
    expect(slot("Inventory tool: Godlike Pickaxe")).toBeInTheDocument();
    expect(slot("Right Hand: Empty")).toBeInTheDocument();
    unmount();

    render(<Picker toolbeltTier={0} />);
    expect(
      slot("Inventory tool: Needs the toolbelt upgrade")
    ).toBeDisabled();
  });

  it("says when nothing matches, and closes on Escape", () => {
    render(<Picker />);
    fireEvent.click(slot("Helmet: Empty"));
    const search = screen.getByRole("combobox");
    fireEvent.change(search, { target: { value: "zzz" } });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(screen.getByText("No items found")).toBeInTheDocument();
    fireEvent.keyDown(search, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
