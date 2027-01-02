"use client";

import { useState } from "react";
import Pic from "@/components/ui/Pic";

const PICTURE_SIZE = 24;
const UNKNOWN_TASK = "/skills/mining.png";

/** The last task is an item or an enemy, and the API does not say which. */
const getSources = (task: string) => [
  `/gameimages/${task}.png`,
  `/pvmstats/${task.replace(/_/g, "")}.png`,
];

export default function TaskPicture({ task }: { task?: string }) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const source =
    (task ? getSources(task) : []).find(
      (candidate) => !failedSources.includes(candidate)
    ) ?? UNKNOWN_TASK;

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
