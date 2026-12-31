"use client";

import type { ReactNode } from "react";
import EmptyState from "@/components/ui/EmptyState";
import Pic from "@/components/ui/Pic";
import Window from "@/components/ui/Window";
import type { Requirements } from "@/utils/bosses/bossData";
import { capitalize, formatNumber } from "@/utils/format";

const WIKI_URL = "https://idleclans.wiki/w/Main_Page";
const PICTURE_SIZE = 56;

interface EncyclopediaWindowProps {
  subtitle: string;
  /** Name shown when there is no saved data about the boss or raid. */
  name: string;
  data?: { name: string; displayName: string };
  onClose: () => void;
  children: ReactNode;
}

/** Frame shared by the boss and raid windows. */
export function EncyclopediaWindow({
  subtitle,
  name,
  data,
  onClose,
  children,
}: EncyclopediaWindowProps) {
  return (
    <Window
      title={data?.displayName ?? name}
      subtitle={subtitle}
      image={
        data && <Pic src={`/gameimages/${data.name}.png`} size={PICTURE_SIZE} />
      }
      onClose={onClose}
    >
      {data ? (
        <div className="ic-stack">
          {children}
          <p className="ic-small ic-muted">
            Data from the{" "}
            <a
              href={WIKI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ic-link"
            >
              Idle Clans Wiki
            </a>
            .
          </p>
        </div>
      ) : (
        <EmptyState title={`There is no information about ${name} yet.`} />
      )}
    </Window>
  );
}

interface SectionProps {
  title: string;
  children: ReactNode;
}

export function Section({ title, children }: SectionProps) {
  return (
    <section>
      <h3 className="ic-h3 mb-2">{title}</h3>
      {children}
    </section>
  );
}

/** "valleyOfGodsKills" becomes "Valley of gods kills". */
const getRequirementLabel = (key: string) =>
  capitalize(key.replace(/([A-Z])/g, " $1").toLowerCase());

const MODES = [
  { id: "normal", label: "Normal" },
  { id: "ironman", label: "Ironman" },
] as const;

interface RequirementsSectionProps {
  title: string;
  requirements?: Requirements;
}

/** Kills needed before the fight opens, for both game modes side by side. */
export function RequirementsSection({
  title,
  requirements,
}: RequirementsSectionProps) {
  const names = [
    ...new Set(MODES.flatMap(({ id }) => Object.keys(requirements?.[id] ?? {}))),
  ];
  if (names.length === 0) return null;

  return (
    <Section title={title}>
      <table className="ic-stats">
        <thead>
          <tr>
            <th scope="col">
              <span className="ic-vh">Boss</span>
            </th>
            {MODES.map(({ id, label }) => (
              <th key={id} scope="col" className="ic-muted">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {names.map((name) => (
            <tr key={name}>
              <th scope="row">{getRequirementLabel(name)}</th>
              {MODES.map(({ id }) => {
                const kills = requirements?.[id][name];
                return (
                  <td key={id}>
                    {kills === undefined ? "None" : formatNumber(kills)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}
