"use client";

import { useState, type FormEvent } from "react";
import Field from "@/components/ui/Field";
import Pic from "@/components/ui/Pic";
import type { useLoadouts } from "@/hooks/useLoadouts";
import type { CombatResult } from "@/utils/calculator/combatCalculator";
import { formatGold, formatNumber } from "@/utils/calculator/format";
import {
  findLoadout,
  getFreeName,
  MAX_LOADOUT_NAME,
  type SavedLoadout,
} from "@/utils/calculator/loadouts";
import { getItemImage } from "@/utils/equipmentHelper";
import { getItem } from "@/utils/gamedata/items";

const WEAPON_SIZE = 40;

export interface LoadoutRow {
  /** Undefined for the gear that is not a loadout. */
  name: string | undefined;
  weaponId: number | undefined;
  result: CombatResult;
  goalXpPerHour: number;
}

interface LoadoutsProps {
  loadouts: ReturnType<typeof useLoadouts>;
  rows: LoadoutRow[];
  enemyName: string;
  /** Such as "Strength XP". */
  xpLabel: string;
  hasPlayer: boolean;
}

/** Saved gear sets to switch between, compared against one enemy. */
export default function Loadouts({
  loadouts,
  rows,
  enemyName,
  xpLabel,
  hasPlayer,
}: LoadoutsProps) {
  const { list, active, current, isChanged } = loadouts;
  const [form, setForm] = useState<{ isNew: boolean; name: string }>();
  const [removed, setRemoved] = useState<SavedLoadout>();

  const typedName = form?.name.trim() ?? "";
  const sameName = findLoadout(list, typedName);
  const isTaken = Boolean(sameName && (form?.isNew || sameName !== active));

  const openNewForm = () => {
    const weapon = getItem(current.loadout.rightHand)?.name ?? "Loadout";
    setForm({ isNew: true, name: getFreeName(list, weapon) });
    setRemoved(undefined);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form || !typedName || isTaken) return;
    if (form.isNew) loadouts.save(typedName);
    else loadouts.rename(typedName);
    setForm(undefined);
  };
  const choose = (name: string | undefined) => {
    loadouts.choose(name);
    setForm(undefined);
    setRemoved(undefined);
  };

  return (
    <div className="mb-5 flex flex-col gap-3">
      {list.length > 0 ? (
        <>
          <p className="ic-small ic-muted">
            {xpLabel} and gold per hour against {enemyName}. Choose another enemy in
            the table below to compare there.
          </p>
          <ul aria-label="Loadouts" className="ic-loadouts">
            {rows.map(({ name, weaponId, result, goalXpPerHour }) => {
              const weapon = getItem(weaponId);
              const isActive = name === active?.name;
              return (
                <li key={name ?? ""}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => choose(name)}
                    className="ic-loadout"
                  >
                    {weapon ? (
                      <Pic src={getItemImage(weapon)} size={WEAPON_SIZE} />
                    ) : (
                      <span style={{ width: WEAPON_SIZE }} />
                    )}
                    <span className="min-w-0">
                      <span className="ic-strong block truncate">
                        {name ?? (hasPlayer ? "Worn now" : "No loadout")}
                      </span>
                      <span className="ic-cap ic-soft block">
                        {formatNumber(goalXpPerHour)} XP,{" "}
                        {formatGold(result.goldPerHour)} gold
                      </span>
                      {result.deadly && (
                        <span className="ic-cap ic-loss block">
                          Can kill you
                        </span>
                      )}
                      {isActive && isChanged && (
                        <span className="ic-cap ic-muted block">
                          With unsaved changes
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="ic-small ic-muted">
          Save your gear sets as loadouts to switch between them and compare.
          A loadout keeps the gear, potions and enchantments in this browser.
        </p>
      )}

      {form ? (
        <form onSubmit={submit} className="ic-loadoutform">
          <Field
            id="loadoutName"
            label={form.isNew ? "Name of the new loadout" : "New name"}
            value={form.name}
            maxLength={MAX_LOADOUT_NAME}
            autoFocus
            onFocus={(event) => event.target.select()}
            onChange={(name) => setForm({ ...form, name })}
            aria-invalid={isTaken}
            note={isTaken && "Another loadout has this name."}
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!typedName || isTaken}
              className="ic-btn ic-btn-primary"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setForm(undefined)}
              className="ic-btn"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          {active && isChanged && (
            <button
              type="button"
              onClick={() => loadouts.save(active.name, active.name)}
              className="ic-btn ic-btn-sm ic-btn-primary"
            >
              Save changes
            </button>
          )}
          <button
            type="button"
            onClick={openNewForm}
            className={`ic-btn ic-btn-sm ${active ? "" : "ic-btn-primary"}`}
          >
            {active ? "Save as new" : "Save as loadout"}
          </button>
          {isChanged && (
            <button
              type="button"
              onClick={loadouts.undoChanges}
              className="ic-btn ic-btn-sm"
            >
              Undo changes
            </button>
          )}
          {active && (
            <>
              <button
                type="button"
                onClick={() => setForm({ isNew: false, name: active.name })}
                className="ic-btn ic-btn-sm"
              >
                Rename
              </button>
              <button
                type="button"
                onClick={() => {
                  loadouts.remove(active.name);
                  setRemoved(active);
                }}
                className="ic-btn ic-btn-sm"
              >
                Delete
              </button>
            </>
          )}
        </div>
      )}

      <div role="status" className="empty:hidden">
        {removed && !findLoadout(list, removed.name) && (
          <p className="ic-small ic-soft">
            {removed.name} deleted.{" "}
            <button
              type="button"
              onClick={() => {
                loadouts.restore(removed);
                setRemoved(undefined);
              }}
              className="ic-link"
            >
              Undo
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
