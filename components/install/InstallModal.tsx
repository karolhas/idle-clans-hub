"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaTimes } from "react-icons/fa";
import { useModalDismiss } from "@/hooks/useModalDismiss";
import { useInstallStore } from "@/lib/store/installStore";
import { isSafari, type InstallPlatform } from "@/utils/install/installPlatform";
import { AutostartSteps, SafariInstallSteps } from "./InstallSteps";

interface PropsInstallModal {
  platform: InstallPlatform;
  onClose: () => void;
}

export default function InstallModal({ platform, onClose }: PropsInstallModal) {
  const modalRef = useRef<HTMLDivElement>(null);
  const install = useInstallStore((state) => state.install);
  const [isInstalled, setIsInstalled] = useState(false);

  useModalDismiss(modalRef, onClose);

  const handleInstall = async () => {
    const accepted = await install();
    if (accepted) {
      setIsInstalled(true);
    } else {
      onClose();
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-title"
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-xl border border-emerald-700/40 bg-[#002020] p-6 text-left text-gray-300 shadow-2xl"
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 id="install-title" className="text-xl font-bold text-white">
            {isInstalled ? "Idle Clans Hub is installed" : "Install Idle Clans Hub"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close"
            className="rounded p-1 text-gray-400 transition-colors hover:text-white"
          >
            <FaTimes className="h-5 w-5" />
          </button>
        </div>

        {!isInstalled && (
          <>
            <p className="mb-4">
              The Hub gets its own icon and opens in its own window.
            </p>
            {isSafari(platform) ? (
              <SafariInstallSteps platform={platform} />
            ) : (
              <button
                type="button"
                onClick={handleInstall}
                className="rounded-lg bg-emerald-600 px-5 py-2 font-medium text-white transition-colors hover:bg-emerald-500"
              >
                Install
              </button>
            )}
          </>
        )}

        <AutostartSteps platform={platform} />
      </div>
    </div>,
    document.body
  );
}
