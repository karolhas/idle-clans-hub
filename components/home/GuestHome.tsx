"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useId } from "react";
import InstallApp from "@/components/install/InstallApp";
import { Achievements } from "@/components/profile/Badges";
import ProfileRing from "@/components/profile/ProfileRing";
import Stage from "@/components/scene/Stage";
import Art from "@/components/ui/Art";
import CountUp from "@/components/ui/CountUp";
import Skeleton from "@/components/ui/Skeleton";
import ToolLink from "@/components/ui/ToolLink";
import { useMonthlyViewsQuery } from "@/hooks/queries/useMonthlyViewsQuery";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useServerInfoQuery } from "@/hooks/queries/useServerInfoQuery";
import { useAddCharacter } from "@/hooks/useAddCharacter";
import { usePlayerProgress } from "@/hooks/usePlayerProgress";
import { formatNumber } from "@/utils/format";
import { NAV_GROUPS } from "@/utils/navigation";
import { PICTURES } from "@/utils/pictures";
import {
  getAchievements,
  getProfileTier,
} from "@/utils/player/achievements";
import { getGoal } from "@/utils/player/goals";
import { getTotalLevel } from "@/utils/player/playerStats";
import { getSearchPath } from "@/utils/search/searchPath";
import { CALCULATORS, MainTools } from "./MainTools";
import SkillGoalRow from "./SkillGoalRow";

// Both bring the data of all items, so they come after the page
const BestGold = dynamic(() => import("./BestGold"), {
  ssr: false,
  loading: () => <Skeleton height={400} />,
});
const BiggestSavings = dynamic(() => import("./BiggestSavings"), {
  ssr: false,
  loading: () => <Skeleton height={400} />,
});

// The API has no player history, so a new record has to be entered here
const PLAYER_PEAK = { players: 2885, date: "in February 2026" };

/** Player shown as an example: the author of the Hub. */
const EXAMPLE_PLAYER = "HSK";
const EXAMPLE_SKILLS = 3;
const EXAMPLE_BADGES = 2;

/** Home for someone who has not picked a character. */
export default function GuestHome() {
  return (
    <>
      <Stage>
        <h1 className="ic-display">See how far your character has come</h1>
        <p className="ic-lead mb-6 mt-4">
          Type your in-game name to see your levels, ranks and bosses, and what
          is closest to done.
        </p>
        <NameForm />
        <ServerFacts />
      </Stage>
      <MainTools />
      <ExamplePlayer />
      <OtherPages />
      <div className="ic-two">
        <BestGold />
        <BiggestSavings />
      </div>
      <InstallApp className="ic-btn self-start" />
    </>
  );
}

function NameForm() {
  const inputId = useId();
  const { name, setName, add, isPending, error } = useAddCharacter(() =>
    window.scrollTo({ top: 0 })
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        add();
      }}
    >
      <label className="ic-label" htmlFor={inputId}>
        In-game name
      </label>
      <div className="flex max-w-[520px] flex-wrap gap-3">
        <input
          id={inputId}
          type="text"
          autoComplete="off"
          placeholder={`For example ${EXAMPLE_PLAYER}`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="ic-input !w-auto flex-[1_1_240px]"
        />
        <button
          type="submit"
          disabled={isPending || !name.trim()}
          className="ic-btn ic-btn-primary"
        >
          {isPending ? "Looking for you" : "Show my progress"}
        </button>
      </div>
      {error && (
        <p role="alert" className="ic-small ic-loss mt-3">
          {error}
        </p>
      )}
      <p className="ic-small ic-muted mt-3">
        No account needed. The name stays in this browser.
      </p>
    </form>
  );
}

function ExamplePlayer() {
  const { data: player } = usePlayerQuery(EXAMPLE_PLAYER);
  const progress = usePlayerProgress(player);
  if (!player) return <Skeleton height={232} />;

  const { skills, rank } = progress;
  const goal = getGoal(skills);
  return (
    <Link
      href={getSearchPath("player", player.username)}
      prefetch={false}
      className="ic-panel ic-example"
    >
      <span>
        <span className="ic-small ic-muted">
          For example, this is {player.username}
        </span>
        <span className="mb-4 mt-4 flex items-center gap-4">
          <ProfileRing
            name={player.username}
            tier={getProfileTier(progress)}
            size={68}
          />
          <span>
            <span className="ic-h1 block">{player.username}</span>
            <span className="ic-small ic-soft">
              Level {formatNumber(getTotalLevel(skills))}
              {rank && `, rank #${formatNumber(rank)}`}
            </span>
          </span>
        </span>
        <Achievements
          achievements={getAchievements(progress, player).slice(
            0,
            EXAMPLE_BADGES
          )}
        />
      </span>
      <ul>
        {goal.left.slice(0, EXAMPLE_SKILLS).map((skill) => (
          <SkillGoalRow key={skill.name} skill={skill} goalXp={goal.skillXp} />
        ))}
      </ul>
    </Link>
  );
}

function ServerFacts() {
  const { data: onlinePlayers = 0 } = useServerInfoQuery();
  const { data: analytics } = useMonthlyViewsQuery();
  const isNewPeak = onlinePlayers > PLAYER_PEAK.players;

  return (
    <dl className="ic-facts ic-facts-row ic-stage-facts">
      <div>
        <dt>Players online now</dt>
        <dd className="ic-figure-sm">
          {onlinePlayers > 0 ? <CountUp value={onlinePlayers} /> : "…"}
        </dd>
      </div>
      <div>
        <dt>Most players at once</dt>
        <dd className="ic-figure-sm">
          {formatNumber(Math.max(onlinePlayers, PLAYER_PEAK.players))}{" "}
          <span className="ic-small ic-muted font-sans font-normal tracking-normal">
            {isNewPeak ? "right now, a new record" : PLAYER_PEAK.date}
          </span>
        </dd>
      </div>
      <div>
        <dt>Hub visitors a month</dt>
        <dd className="ic-figure-sm">
          {analytics?.views ? <CountUp value={analytics.views} /> : "…"}
        </dd>
      </div>
    </dl>
  );
}

const GROUP_PICTURES: Record<string, string> = {
  "Players and clans": PICTURES.clan,
  Market: PICTURES.deals,
  Learn: PICTURES.guides,
};

function OtherPages() {
  return (
    <div className="ic-thirds">
      {NAV_GROUPS.filter((group) => group !== CALCULATORS).map(
        ({ title, pages }) => (
          <section key={title}>
            <h2 className="ic-h2 mb-2">
              <Art src={GROUP_PICTURES[title]} size={28} />
              {title}
            </h2>
            {pages.map((page) => (
              <ToolLink key={page.href} {...page} />
            ))}
          </section>
        )
      )}
    </div>
  );
}
