"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";
import { useAddCharacter } from "@/hooks/useAddCharacter";

/** Form in the character menu: checks the name in the game and saves it. */
export default function AddCharacter({ onAdd }: { onAdd: () => void }) {
  const router = useRouter();
  const inputId = useId();
  const { name, setName, add, isPending, error } = useAddCharacter(() => {
    onAdd();
    router.push("/");
  });

  return (
    <form
      className="p-3"
      onSubmit={(event) => {
        event.preventDefault();
        add();
      }}
    >
      <label className="ic-label" htmlFor={inputId}>
        Add a character
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          className="ic-input"
          type="text"
          autoComplete="off"
          placeholder="In-game name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button
          type="submit"
          className="ic-btn ic-btn-primary"
          disabled={isPending || !name.trim()}
        >
          {isPending ? "Adding" : "Add"}
        </button>
      </div>
      {error && (
        <p role="alert" className="ic-small ic-loss mt-2">
          {error}
        </p>
      )}
      <p className="ic-cap ic-muted mt-3">
        The Hub opens on the character you pick. Saved in this browser, no
        account.
      </p>
    </form>
  );
}
