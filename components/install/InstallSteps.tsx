import type { InstallPlatform } from "@/utils/install/installPlatform";

const LIST_STYLE = "list-decimal space-y-2 pl-5 text-sm";

/** Safari has no install window that a website could open. */
export function SafariInstallSteps({ platform }: { platform: InstallPlatform }) {
  if (platform === "safari-ios") {
    return (
      <ol className={LIST_STYLE}>
        <li>
          Tap <strong>Share</strong>. You may need to tap the three dots next to
          the address bar first.
        </li>
        <li>
          Tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.
        </li>
      </ol>
    );
  }

  return (
    <ol className={LIST_STYLE}>
      <li>
        In the menu bar, choose <strong>File</strong>, then{" "}
        <strong>Add to Dock</strong>. This needs macOS Sonoma or newer.
      </li>
      <li>
        Click <strong>Add</strong>.
      </li>
    </ol>
  );
}

const AUTOSTART_STEPS: Partial<Record<InstallPlatform, React.ReactNode>> = {
  chrome: (
    <>
      <li>
        Go to <code className="text-white">chrome://apps</code>.
      </li>
      <li>
        Right-click Idle Clans Hub and select <strong>Launch at startup</strong>.
      </li>
    </>
  ),
  edge: (
    <>
      <li>
        Go to <code className="text-white">edge://apps</code>.
      </li>
      <li>
        Select <strong>Details</strong> on Idle Clans Hub and turn on{" "}
        <strong>Auto-start on device login</strong>.
      </li>
    </>
  ),
  "safari-mac": (
    <>
      <li>
        Open <strong>System Settings</strong>, then <strong>General</strong>,
        then <strong>Login Items &amp; Extensions</strong>.
      </li>
      <li>
        Click the <strong>Add</strong> button below the list and select Idle
        Clans Hub.
      </li>
    </>
  ),
};

/** Shows nothing on phones, where apps cannot start on their own. */
export function AutostartSteps({ platform }: { platform: InstallPlatform }) {
  const steps = AUTOSTART_STEPS[platform];
  if (!steps) return null;

  return (
    <>
      <h3 className="mb-2 mt-5 font-semibold text-white">
        Open it when your computer starts
      </h3>
      <p className="mb-3 text-sm">
        This is optional. Turn it on after installing:
      </p>
      <ol className={LIST_STYLE}>{steps}</ol>
    </>
  );
}
