"use client";

import { useRouter } from "next/navigation";
import { TbChevronDown, TbPlus, TbX } from "react-icons/tb";
import Crest from "@/components/ui/Crest";
import {
  chooseCharacter,
  forgetCharacter,
  useCharacters,
} from "@/lib/store/characters";
import AddCharacter from "./AddCharacter";
import Popover from "./Popover";

/** Chooses the character that the home page and the rankings show. */
export default function CharacterMenu() {
  const { list, active } = useCharacters();
  const router = useRouter();

  return (
    <>
      <div className="ic-for-guest">
        <Popover
          label="Add my character"
          button={
            <>
              <span className="ic-hide-sm">Add my character</span>
              <TbPlus size={20} className="ic-only-sm" />
            </>
          }
          buttonClassName="ic-btn ic-btn-sm"
          width={320}
        >
          {(close) => <AddCharacter onAdd={close} />}
        </Popover>
      </div>

      <div className="ic-for-player">
        <Popover
          label={`Character: ${active ?? "loading"}`}
          button={
            <>
              <Crest name={active ?? ""} />
              <span>{active}</span>
              <TbChevronDown size={16} />
            </>
          }
          buttonClassName="ic-who"
          width={320}
        >
          {(close) => (
            <>
              <ul>
                {list.map(({ name, clan }) => (
                  <li key={name} className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-pressed={name === active}
                      onClick={() => {
                        chooseCharacter(name);
                        close();
                        router.push("/");
                      }}
                      className="ic-popitem"
                    >
                      <Crest name={name} />
                      <span className="min-w-0">
                        <span className="ic-strong block truncate leading-5">
                          {name}
                        </span>
                        {clan && (
                          <span className="ic-cap ic-muted">{clan}</span>
                        )}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${name}`}
                      onClick={() => forgetCharacter(name)}
                      className="ic-iconbtn"
                    >
                      <TbX size={18} />
                    </button>
                  </li>
                ))}
              </ul>
              <AddCharacter onAdd={close} />
            </>
          )}
        </Popover>
      </div>
    </>
  );
}
