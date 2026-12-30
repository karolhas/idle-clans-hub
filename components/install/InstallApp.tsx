"use client";

import { useCallback, useState } from "react";
import { FaDownload } from "react-icons/fa";
import { useInstallPlatform } from "@/hooks/useInstallPlatform";
import { useInstallStore } from "@/lib/store/installStore";
import { isSafari } from "@/utils/install/installPlatform";
import InstallModal from "./InstallModal";

/** Shows nothing unless the browser offers installing the Hub or is Safari. */
export default function InstallApp() {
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
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#031111] border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-400 hover:shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-all duration-300 shadow-lg shadow-emerald-500/5"
        >
          <FaDownload className="w-4 h-4" />
          <span className="font-medium">Install app</span>
        </button>
      )}
      {isOpen && <InstallModal platform={platform} onClose={close} />}
    </>
  );
}
