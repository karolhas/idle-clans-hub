"use client";

import GearPicker from "@/components/calculator/GearPicker";
import {
  EnchantmentSelect,
  PotionToggles,
} from "@/components/calculator/LoadoutExtras";
import Loadouts from "@/components/calculator/Loadouts";
import Fold from "@/components/ui/Fold";
import Panel from "@/components/ui/Panel";
import Select from "@/components/ui/Select";
import { useLoadouts } from "@/hooks/useLoadouts";
import { loadoutStore } from "@/lib/store/loadouts";
import type { Player } from "@/types/player.types";
import {
  activateLoadout,
  findLoadout,
  getEditorKey,
  getPlayerKey,
  getSkillKey,
} from "@/utils/calculator/loadouts";
import { ALL_SKILLS } from "@/utils/calculator/playerState";
import { capitalize } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";

const NO_LOADOUT = "";

/** Gear sets of the player's own character, for the calculators. */
export default function LoadoutsTab({ player }: { player: Player }) {
  const { username } = player;
  const loadouts = useLoadouts(player, getEditorKey(username));
  const { list, active: names } = loadoutStore.use();

  const uses = [
    { key: getPlayerKey(username), label: "Combat", none: "Worn now" },
    ...ALL_SKILLS.map((skill) => ({
      key: getSkillKey(username, skill),
      label: capitalize(skill),
      none: "None",
    })),
  ].map((use) => ({ ...use, name: findLoadout(list, names[use.key])?.name }));

  const getUses = (name: string) =>
    uses
      .filter((use) => use.name === name)
      .map(({ label }) => label)
      .join(", ");

  const rows = [
    {
      name: undefined,
      weaponId: loadouts.worn.loadout.rightHand,
      details: "From your profile",
    },
    ...list.map(({ name, gear }) => ({
      name,
      weaponId: gear.rightHand,
      details: getUses(name) || "Not used yet",
    })),
  ];

  return (
    <>
      <Panel
        title="Loadouts"
        picture={PICTURES.loadouts}
        action={
          <p className="ic-small ic-muted">Pick a slot to change the item</p>
        }
      >
        <Loadouts
          loadouts={loadouts}
          rows={rows}
          intro="Pick a loadout to change it. Only you see them, because they stay in this browser."
          hasPlayer
        />
        <GearPicker
          loadout={loadouts.current.loadout}
          worn={loadouts.worn.loadout}
          onChange={loadouts.changeGear}
          tool={loadouts.tool}
          onToolChange={loadouts.changeTool}
          toolbeltTier={player.upgrades?.toolbeltUpgrade ?? 0}
        />
        <div className="ic-form ic-divided">
          <EnchantmentSelect loadouts={loadouts} hasPlayer />
        </div>
        <Fold
          className="ic-divided"
          trigger={<span className="ic-link">Combat potions</span>}
        >
          <div className="ic-form mt-4">
            <PotionToggles loadouts={loadouts} />
          </div>
        </Fold>
      </Panel>

      {list.length > 0 && (
        <Panel title="What you use them for">
          <p className="ic-small ic-muted mb-4">
            The combat and XP calculators fill in this gear for {username}.
          </p>
          <div className="ic-form">
            {uses.map(({ key, label, none, name }) => (
              <Select
                key={key}
                id={`loadout-${label}`}
                label={label}
                value={name ?? NO_LOADOUT}
                onChange={(chosen) =>
                  loadoutStore.set(
                    activateLoadout(
                      loadoutStore.get(),
                      key,
                      chosen || undefined
                    )
                  )
                }
                options={[
                  { value: NO_LOADOUT, label: none },
                  ...list.map((loadout) => ({
                    value: loadout.name,
                    label: loadout.name,
                  })),
                ]}
              />
            ))}
          </div>
        </Panel>
      )}
    </>
  );
}
