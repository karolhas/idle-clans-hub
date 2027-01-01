import { fireEvent, render, screen, within } from "@testing-library/react";
import LoadoutsTab from "@/components/profile/LoadoutsTab";
import { loadoutStore } from "@/lib/store/loadouts";
import type { Player } from "@/types/player.types";
import { getPlayerKey, getSkillKey } from "@/utils/calculator/loadouts";
import { getAllItems } from "@/utils/gamedata/items";

beforeAll(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
});

const itemId = (key: string) =>
  getAllItems().find((item) => item.key === key)!.id;
const player = {
  username: "HSK",
  equipment: { rightHand: itemId("guardians_lamp") },
  upgrades: { toolbeltUpgrade: 2 },
} as unknown as Player;

it("sets up a skilling loadout and what it is used for", () => {
  render(<LoadoutsTab player={player} />);
  const button = (name: string | RegExp) =>
    screen.getByRole("button", { name });
  expect(screen.queryByText("What you use them for")).toBeNull();

  fireEvent.click(button("Inventory tool: Empty"));
  fireEvent.click(screen.getByRole("option", { name: "Godlike Pickaxe" }));
  fireEvent.click(button("Save as loadout"));
  fireEvent.change(screen.getByLabelText("Name of the new loadout"), {
    target: { value: "Mines" },
  });
  fireEvent.click(button("Save"));

  // Editing a loadout here does not change what the combat calculator uses
  const card = () =>
    within(screen.getByRole("list", { name: "Loadouts" })).getByRole("button", {
      name: /Mines/,
    });
  expect(card()).toHaveTextContent("Not used yet");
  expect(loadoutStore.get().active[getPlayerKey("HSK")]).toBeUndefined();

  fireEvent.change(screen.getByLabelText("Mining"), {
    target: { value: "Mines" },
  });
  expect(card()).toHaveTextContent("Mining");
  expect(loadoutStore.get().active[getSkillKey("HSK", "mining")]).toBe("Mines");

  fireEvent.click(button("Delete"));
  expect(loadoutStore.get()).toEqual({ list: [], active: {} });
});
