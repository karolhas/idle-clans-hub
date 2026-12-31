"use client";

import { useState } from "react";
import Window from "@/components/ui/Window";
import { useInstallStore } from "@/lib/store/installStore";
import { isSafari, type InstallPlatform } from "@/utils/install/installPlatform";
import { AutostartSteps, SafariInstallSteps } from "./InstallSteps";

const WINDOW_WIDTH = 512;

interface PropsInstallModal {
  platform: InstallPlatform;
  onClose: () => void;
}

export default function InstallModal({ platform, onClose }: PropsInstallModal) {
  const install = useInstallStore((state) => state.install);
  const [isInstalled, setIsInstalled] = useState(false);

  const handleInstall = async () => {
    const accepted = await install();
    if (accepted) {
      setIsInstalled(true);
    } else {
      onClose();
    }
  };

  return (
    <Window
      title={isInstalled ? "Idle Clans Hub is installed" : "Install Idle Clans Hub"}
      onClose={onClose}
      maxWidth={WINDOW_WIDTH}
    >
      <div className="text-ink-soft">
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
                className="ic-btn ic-btn-primary"
              >
                Install
              </button>
            )}
          </>
        )}

        <AutostartSteps platform={platform} />
      </div>
    </Window>
  );
}
