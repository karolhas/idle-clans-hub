"use client";

import { useCallback, useState } from "react";
import { FaDownload } from "react-icons/fa";
import { useInstallStore } from "@/lib/store/installStore";
import InstallModal from "./InstallModal";

/** Shows nothing unless the browser says that the Hub can be installed. */
export default function InstallApp() {
  const canInstall = useInstallStore((state) => state.installEvent !== null);
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <>
      {canInstall && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#031111] border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-400 hover:shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-all duration-300 shadow-lg shadow-emerald-500/5"
        >
          <FaDownload className="w-4 h-4" />
          <span className="font-medium">Install app</span>
        </button>
      )}
      {isOpen && <InstallModal onClose={close} />}
    </>
  );
}
