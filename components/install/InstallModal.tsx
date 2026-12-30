"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaTimes } from "react-icons/fa";
import { useModalDismiss } from "@/hooks/useModalDismiss";
import { useInstallStore } from "@/lib/store/installStore";

interface PropsInstallModal {
  onClose: () => void;
}

export default function InstallModal({ onClose }: PropsInstallModal) {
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
            <button
              type="button"
              onClick={handleInstall}
              className="rounded-lg bg-emerald-600 px-5 py-2 font-medium text-white transition-colors hover:bg-emerald-500"
            >
              Install
            </button>
          </>
        )}

        <h3 className="mb-2 mt-5 font-semibold text-white">
          Open it when your computer starts
        </h3>
        <p className="mb-3 text-sm">
          This is optional. Turn it on in your browser after installing:
        </p>
        <ul className="space-y-3 text-sm">
          <li>
            <strong className="text-emerald-400">Edge:</strong> go to{" "}
            <code className="text-white">edge://apps</code>, select{" "}
            <strong>Details</strong> on Idle Clans Hub and turn on{" "}
            <strong>Auto-start on device login</strong>.
          </li>
          <li>
            <strong className="text-emerald-400">Chrome:</strong> go to{" "}
            <code className="text-white">chrome://apps</code>, right-click Idle
            Clans Hub and select <strong>Launch at startup</strong>.
          </li>
        </ul>
      </div>
    </div>,
    document.body
  );
}
