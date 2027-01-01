import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import CombatCalculator from "@/components/calculator/CombatCalculator";
import type { Player } from "@/types/player.types";
import {
  getFreeName,
  NO_POTIONS,
  parseLoadouts,
  putLoadout,
  removeLoadout,
  type SavedLoadout,
} from "@/utils/calculator/loadouts";
import { getAllItems } from "@/utils/gamedata/items";
import { STORAGE_KEYS } from "@/utils/preferences/storageKeys";

const itemId = (name: string) =>
  getAllItems().find((item) => item.name === name)!.id;
const BOW = itemId("Otherworldly Bow");
const HELMET = itemId("Citadel Helmet");

const loadout = (name: string, changes: Partial<SavedLoadout> = {}) => ({
  name,
  gear: {},
  potions: NO_POTIONS,
  enchantments: "none" as const,
  ...changes,
});

beforeAll(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
beforeEach(() => localStorage.clear());

describe("saved loadouts", () => {
  it("drops what is damaged and keeps the rest", () => {
    const { list, active } = parseLoadouts(
      JSON.stringify({
        list: [
          {
            name: "Bow",
            gear: { rightHand: BOW, head: "x", pocket: 3 },
            tool: BOW,
            potions: { swiftness: true, other: true },
            enchantments: { archery: 10, magic: 0, woodcutting: 5, luck: 3 },
          },
          { name: "Empty" },
          { gear: {} },
          null,
        ],
        active: { hsk: "Bow", hahns: "Gone" },
      })
    );
    expect(list).toEqual([
      loadout("Bow", {
        gear: { rightHand: BOW },
        potions: { ...NO_POTIONS, swiftness: true },
        enchantments: { archery: 10, magic: 0, woodcutting: 5 },
      }),
      loadout("Empty"),
    ]);
    expect(active).toEqual({ hsk: "Bow" });
    expect(parseLoadouts("null")).toEqual({ list: [], active: {} });
  });

  it("follows a new name and forgets a deleted loadout for every player", () => {
    const saved = {
      list: [loadout("Bow"), loadout("Staff")],
      active: { hsk: "Bow", hahns: "Staff" },
    };
    const renamed = putLoadout(saved, loadout("Boss bow"), "Bow");
    expect(renamed.list.map(({ name }) => name)).toEqual(["Boss bow", "Staff"]);
    expect(renamed.active).toEqual({ hsk: "Boss bow", hahns: "Staff" });
    expect(removeLoadout(renamed, "Boss bow").active).toEqual({ hahns: "Staff" });
  });

  it("suggests a name that is not taken", () => {
    expect(getFreeName([], "Bow")).toBe("Bow");
    expect(getFreeName([loadout("bow"), loadout("Bow 2")], "Bow")).toBe("Bow 3");
  });
});

describe("CombatCalculator with loadouts", () => {
  const player = (username: string, changes: Partial<Player> = {}) =>
    ({
      username,
      skillExperiences: {},
      equipment: { head: HELMET },
      upgrades: {},
      ...changes,
    }) as unknown as Player;

  const open = (of?: Player) =>
    render(
      <QueryClientProvider client={new QueryClient()}>
        <CombatCalculator player={of} />
      </QueryClientProvider>
    );
  const button = (name: string | RegExp) => screen.getByRole("button", { name });
  const wearBow = () => {
    fireEvent.click(button("Right Hand: Empty"));
    fireEvent.click(screen.getByRole("option", { name: "Otherworldly Bow" }));
  };
  const saveAs = (name: string) => {
    fireEvent.click(button(/^Save as/));
    fireEvent.change(screen.getByLabelText("Name of the new loadout"), {
      target: { value: name },
    });
    fireEvent.click(button("Save"));
  };
  const cards = () => within(screen.getByRole("list", { name: "Loadouts" }));

  it("remembers the loadout of each player instead of the worn gear", () => {
    const first = open(player("HSK"));
    wearBow();
    fireEvent.click(screen.getByLabelText(/Potion of Great Sight/));
    saveAs("Boss bow");
    first.unmount();

    const second = open(player("HSK"));
    expect(button("Right Hand: Otherworldly Bow")).toBeInTheDocument();
    expect(screen.getByLabelText(/Potion of Great Sight/)).toBeChecked();
    fireEvent.click(cards().getByRole("button", { name: /Worn now/ }));
    expect(button("Right Hand: Empty")).toBeInTheDocument();
    expect(screen.getByLabelText(/Potion of Great Sight/)).not.toBeChecked();
    fireEvent.click(cards().getByRole("button", { name: /Boss bow/ }));
    second.unmount();

    // Someone else's profile shows their own gear
    open(player("Hahns"));
    expect(button("Right Hand: Empty")).toBeInTheDocument();
    expect(cards().getByRole("button", { name: /Boss bow/ })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("keeps the enchantments from when it was saved", () => {
    const boosts = { archery: 20 } as Player["enchantmentBoosts"];
    const first = open(player("HSK", { enchantmentBoosts: boosts }));
    saveAs("Archery");
    first.unmount();

    open(player("HSK", { equipment: {} } as Partial<Player>));
    expect(screen.getByLabelText("Jewellery enchantments")).toHaveValue("saved");
    const { list } = JSON.parse(localStorage.getItem(STORAGE_KEYS.loadouts)!);
    expect(list[0].enchantments).toEqual({ archery: 20 });
  });

  it("picks the best loadout for each enemy that can train the goal", () => {
    localStorage.setItem(
      STORAGE_KEYS.loadouts,
      JSON.stringify({
        list: [
          loadout("Bow", { gear: { rightHand: BOW } }),
          loadout("Stabbing", { gear: { rightHand: itemId("Otherworldly Longsword") } }),
          loadout("Slashing", { gear: { rightHand: itemId("Otherworldly Scimitar") } }),
        ],
        active: {},
      })
    );
    open();
    const names = () =>
      new Set(
        ["Bow", "Stabbing", "Slashing"].filter((name) =>
          screen.queryAllByRole("cell", { name }).length
        )
      );
    fireEvent.click(screen.getByLabelText(/Use the best of my loadouts/));
    expect(names()).toContain("Bow");
    fireEvent.change(screen.getByLabelText("Skill to train"), {
      target: { value: "strength" },
    });
    expect(names()).not.toContain("Bow");
    expect(names().size).toBeGreaterThan(0);
    expect(screen.getByText("Strength level 2")).toBeInTheDocument();
    expect(screen.getByText("Aggressive style in the game")).toBeInTheDocument();

    // A bow trains Defence only together with Archery
    fireEvent.change(screen.getByLabelText("Skill to train"), {
      target: { value: "archery" },
    });
    expect(names()).toEqual(new Set(["Bow"]));
  });

  it("says when the weapon can't train the skill", () => {
    open();
    wearBow();
    fireEvent.change(screen.getByLabelText("Skill to train"), {
      target: { value: "strength" },
    });
    expect(screen.getByText(/can't train Strength/)).toBeInTheDocument();
    expect(screen.queryByText("What you gain on the way")).toBeNull();
  });

  it("saves or undoes changes", () => {
    open();
    wearBow();
    saveAs("Bow");
    const empty = () => {
      fireEvent.click(button("Right Hand: Otherworldly Bow"));
      fireEvent.click(screen.getByRole("option", { name: /Empty/ }));
    };
    empty();
    expect(screen.getByText("With unsaved changes")).toBeInTheDocument();
    fireEvent.click(button("Undo changes"));
    expect(button("Right Hand: Otherworldly Bow")).toBeInTheDocument();
    empty();
    fireEvent.click(button("Save changes"));
    expect(screen.queryByText("With unsaved changes")).toBeNull();
    expect(button("Right Hand: Empty")).toBeInTheDocument();
  });

  it("refuses a taken name, renames, deletes and brings back", () => {
    open();
    wearBow();
    saveAs("Bow");
    saveAs("bow");
    expect(screen.getByText("Another loadout has this name.")).toBeInTheDocument();
    fireEvent.click(button("Cancel"));

    fireEvent.click(button("Rename"));
    fireEvent.change(screen.getByLabelText("New name"), {
      target: { value: "Best bow" },
    });
    fireEvent.click(button("Save"));
    expect(cards().getByRole("button", { name: /Best bow/ })).toBeInTheDocument();

    fireEvent.click(button("Delete"));
    expect(screen.queryByRole("list", { name: "Loadouts" })).toBeNull();
    fireEvent.click(button("Undo"));
    expect(cards().getByRole("button", { name: /Best bow/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });
});
