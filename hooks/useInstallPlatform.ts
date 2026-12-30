"use client";

import { useSyncExternalStore } from "react";
import {
  getInstallPlatform,
  type InstallPlatform,
} from "@/utils/install/installPlatform";

// The browser and the kind of window never change while the page is open
const subscribe = () => () => {};

const readPlatform = (): InstallPlatform | null =>
  window.matchMedia("(display-mode: standalone)").matches
    ? null
    : getInstallPlatform(navigator.userAgent, navigator.maxTouchPoints);

/** Null on the server and when the Hub already runs as an installed app. */
export function useInstallPlatform(): InstallPlatform | null {
  return useSyncExternalStore(subscribe, readPlatform, () => null);
}
