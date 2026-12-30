import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import InstallApp from "@/components/install/InstallApp";
import { useInstallStore } from "@/lib/store/installStore";
import { getInstallPlatform } from "@/utils/install/installPlatform";

const AGENTS = {
  chrome:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36",
  edge: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0",
  chromeMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36",
  android:
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36",
  safariMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
  oldSafariMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Safari/605.1.15",
  safariIphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1",
  chromeIphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/159.0.0.0 Mobile/15E148 Safari/604.1",
};

function openIn(agent: keyof typeof AGENTS, isInstalledApp = false) {
  jest.spyOn(navigator, "userAgent", "get").mockReturnValue(AGENTS[agent]);
  window.matchMedia = jest.fn().mockReturnValue({ matches: isInstalledApp });
}

function offerInstall(outcome: "accepted" | "dismissed" = "accepted") {
  const prompt = jest.fn().mockResolvedValue(undefined);
  const event = Object.assign(
    new Event("beforeinstallprompt", { cancelable: true }),
    { prompt, userChoice: Promise.resolve({ outcome }) }
  );
  act(() => {
    window.dispatchEvent(event);
  });
  return prompt;
}

const queryInstallButton = () =>
  screen.queryByRole("button", { name: "Install app" });

beforeEach(() => {
  Object.defineProperty(navigator, "maxTouchPoints", {
    value: 0,
    configurable: true,
  });
  useInstallStore.setState({ installEvent: null });
  openIn("chrome");
});

afterEach(() => jest.restoreAllMocks());

describe("getInstallPlatform", () => {
  it.each([
    ["chrome", "chrome"],
    ["edge", "edge"],
    ["chromeMac", "chrome"],
    ["android", "android"],
    ["safariMac", "safari-mac"],
    ["oldSafariMac", "chrome"],
    ["safariIphone", "safari-ios"],
    ["chromeIphone", "chrome"],
  ] as const)("recognises %s", (agent, platform) => {
    expect(getInstallPlatform(AGENTS[agent], 0)).toBe(platform);
  });

  it("recognises an iPad that introduces itself as a Mac", () => {
    expect(getInstallPlatform(AGENTS.safariMac, 5)).toBe("safari-ios");
  });
});

describe("InstallApp", () => {
  it("shows nothing when the browser does not offer installing", () => {
    const { container } = render(<InstallApp />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the button when the offer came before it was rendered", () => {
    offerInstall();
    render(<InstallApp />);
    expect(queryInstallButton()).toBeInTheDocument();
  });

  it("hides the button after the app is installed from the browser menu", () => {
    render(<InstallApp />);
    offerInstall();
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(queryInstallButton()).not.toBeInTheDocument();
  });

  it("installs the app and keeps the autostart steps on screen", async () => {
    const user = userEvent.setup();
    render(<InstallApp />);
    const prompt = offerInstall("accepted");

    await user.click(queryInstallButton()!);
    expect(prompt).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Install" }));

    expect(prompt).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByText("Idle Clans Hub is installed")
    ).toBeInTheDocument();
    expect(screen.getByText("Launch at startup")).toBeInTheDocument();
    expect(screen.queryByText("edge://apps")).not.toBeInTheDocument();
    expect(queryInstallButton()).not.toBeInTheDocument();
  });

  it("closes after a refusal and shows the button on the next offer", async () => {
    const user = userEvent.setup();
    render(<InstallApp />);
    offerInstall("dismissed");

    await user.click(queryInstallButton()!);
    await user.click(screen.getByRole("button", { name: "Install" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(queryInstallButton()).not.toBeInTheDocument();

    offerInstall();
    expect(queryInstallButton()).toBeInTheDocument();
  });

  it("shows only the Edge steps in Edge", async () => {
    openIn("edge");
    render(<InstallApp />);
    offerInstall();

    await userEvent.click(queryInstallButton()!);
    expect(screen.getByText("Auto-start on device login")).toBeInTheDocument();
    expect(screen.queryByText("chrome://apps")).not.toBeInTheDocument();
  });

  it("explains how to install in Safari, which never offers it", async () => {
    openIn("safariMac");
    render(<InstallApp />);

    await userEvent.click(queryInstallButton()!);
    expect(screen.getByText("Add to Dock")).toBeInTheDocument();
    expect(screen.getByText("Login Items & Extensions")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Install" })
    ).not.toBeInTheDocument();
  });

  it("does not mention autostart on an iPhone", async () => {
    openIn("safariIphone");
    render(<InstallApp />);

    await userEvent.click(queryInstallButton()!);
    expect(screen.getByText("Add to Home Screen")).toBeInTheDocument();
    expect(screen.queryByText(/computer starts/)).not.toBeInTheDocument();
  });

  it("stays hidden inside the installed Safari app", () => {
    openIn("safariMac", true);
    const { container } = render(<InstallApp />);
    expect(container).toBeEmptyDOMElement();
  });
});
