"use client";

import { useCallback, useState } from "react";
import { TbDownload } from "react-icons/tb";
import { useInstallPlatform } from "@/hooks/useInstallPlatform";
import { useInstallStore } from "@/lib/store/installStore";
import { isSafari } from "@/utils/install/installPlatform";
import InstallModal from "./InstallModal";

const ICON_SIZE = 20;

/** Shows nothing unless the browser offers installing the Hub or is Safari. */
export default function InstallApp({
  className = "ic-navitem",
}: {
  className?: string;
}) {
  const hasOffer = useInstallStore((state) => state.installEvent !== null);
  const platform = useInstallPlatform();
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  if (!platform) return null;

  return (
    <>
      {(hasOffer || isSafari(platform)) && (
        <button
          type="button"
          title="Install app"
          onClick={() => setIsOpen(true)}
          className={className}
        >
          <TbDownload size={ICON_SIZE} />
          <span>Install app</span>
        </button>
      )}
      {isOpen && <InstallModal platform={platform} onClose={close} />}
    </>
  );
}
