"use client";

import { useState } from "react";
import { TbPick } from "react-icons/tb";
import Pic from "@/components/ui/Pic";

const PICTURE_SIZE = 24;

/** The last task is an item or an enemy, and the API does not say which. */
const getSources = (task: string) => [
  `/gameimages/${task}.png`,
  `/pvmstats/${task.replace(/_/g, "")}.png`,
];

export default function TaskPicture({ task }: { task?: string }) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const source = (task ? getSources(task) : []).find(
    (candidate) => !failedSources.includes(candidate)
  );

  if (!source) return <TbPick size={21} />;
  return (
    <span className="ic-factpic">
      <Pic
        key={source}
        src={source}
        size={PICTURE_SIZE}
        onError={() => setFailedSources((failed) => [...failed, source])}
      />
    </span>
  );
}
