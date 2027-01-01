import { fireEvent, render, screen } from "@testing-library/react";
import Calculator from "@/components/calculator/Calculator";
import { loadoutStore } from "@/lib/store/loadouts";
import type { Player } from "@/types/player.types";
import { NO_POTIONS } from "@/utils/calculator/loadouts";
import { getAllItems } from "@/utils/gamedata/items";

const itemId = (key: string) =>
  getAllItems().find((item) => item.key === key)!.id;
const player = {
  username: "HSK",
  skillExperiences: {},
  upgrades: {},
} as unknown as Player;

it("fills in the skill from a loadout and remembers it", () => {
  loadoutStore.set({
    list: [
      {
        name: "Mining",
        gear: { rightHand: itemId("guardians_lamp") },
        tool: itemId("godlike_pickaxe"),
        potions: NO_POTIONS,
        enchantments: "none",
      },
    ],
    active: {},
  });
  const openMining = () => {
    const view = render(<Calculator playerData={player} />);
    fireEvent.click(screen.getByRole("button", { name: /Mining/ }));
    return view;
  };
  const tool = () => screen.getByLabelText("Tool");
  const lamp = () => screen.getByLabelText(/Guardian's Lamp/);

  const first = openMining();
  expect(tool()).toHaveValue("none");
  fireEvent.change(screen.getByLabelText("Gear from a loadout"), {
    target: { value: "Mining" },
  });
  expect(tool()).toHaveValue("t6");
  expect(lamp()).toBeChecked();
  first.unmount();

  openMining();
  expect(tool()).toHaveValue("t6");
  fireEvent.change(screen.getByLabelText("Gear from a loadout"), {
    target: { value: "" },
  });
  expect(tool()).toHaveValue("none");
  expect(lamp()).not.toBeChecked();
});
