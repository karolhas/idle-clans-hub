import { create } from "zustand";

/** Chromium-only event, missing from the TypeScript DOM types. */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface InstallState {
  /** Set only while the browser is ready to install the Hub. */
  installEvent: BeforeInstallPromptEvent | null;
  /** Opens the browser's install window and tells if the player accepted. */
  install: () => Promise<boolean>;
}

export const useInstallStore = create<InstallState>()((set, get) => ({
  installEvent: null,
  install: async () => {
    const { installEvent } = get();
    if (!installEvent) return false;

    // An event works only once, the browser sends a new one after a refusal
    set({ installEvent: null });
    try {
      await installEvent.prompt();
      const { outcome } = await installEvent.userChoice;
      return outcome === "accepted";
    } catch {
      return false;
    }
  },
}));

// Listens from the moment the script loads, on every page, because the browser
// may send the event before the page with the button is rendered
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    useInstallStore.setState({
      installEvent: event as BeforeInstallPromptEvent,
    });
  });
  window.addEventListener("appinstalled", () => {
    useInstallStore.setState({ installEvent: null });
  });
}
