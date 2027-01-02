"use client";

import Link from "next/link";
import type { FormEvent, ReactNode } from "react";
import { TbUser } from "react-icons/tb";
import PageHeader from "@/components/ui/PageHeader";
import SlideMark from "@/components/ui/SlideMark";
import type { Player } from "@/types/player.types";
import { getClanName } from "@/utils/player/profileDetails";

const CALCULATORS = [
  { id: "xp", href: "/calculator", label: "XP" },
  { id: "combat", href: "/calculator/combat", label: "Combat" },
  { id: "money", href: "/calculator/money-makers", label: "Money makers" },
  { id: "upgrades", href: "/calculator/upgrades", label: "Upgrades" },
  { id: "pets", href: "/calculator/pets", label: "Pets" },
] as const;

type CalculatorId = (typeof CALCULATORS)[number]["id"];

interface CalculatorHeaderProps {
  current: CalculatorId;
  title: string;
  /** What the calculator does, in one or two sentences. */
  children: ReactNode;
  /** The player whose data fills in the calculator. */
  player?: Player | null;
  username: string;
  onUsernameChange: (username: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

/** Title of a calculator, links to the others and the name of the player. */
export default function CalculatorHeader({
  current,
  title,
  children,
  player,
  username,
  onUsernameChange,
  onSubmit,
  isLoading,
}: CalculatorHeaderProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <>
      <PageHeader title={title}>{children}</PageHeader>
      <div className="ic-toolbar">
        <nav aria-label="Calculators" className="ic-seg">
          {CALCULATORS.map(({ id, href, label }) => (
            <Link
              key={id}
              href={href}
              aria-current={id === current ? "page" : undefined}
            >
              {id === current && <SlideMark group="calculators" />}
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <form onSubmit={submit} className="flex flex-[1_1_340px] gap-2">
          <div className="ic-search min-w-0 max-w-[260px] flex-1">
            <TbUser size={20} />
            <input
              type="text"
              aria-label="Player name"
              placeholder="Player name"
              autoComplete="off"
              spellCheck={false}
              value={username}
              onChange={(event) => onUsernameChange(event.target.value)}
              className="ic-input"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !username.trim()}
            className="ic-btn"
          >
            {isLoading ? "Loading" : "Load profile"}
          </button>
        </form>
        <p role="status" className="ic-small ic-soft">
          {player &&
            `Using the profile of ${[player.username, getClanName(player)]
              .filter(Boolean)
              .join(", ")}`}
        </p>
      </div>
    </>
  );
}
