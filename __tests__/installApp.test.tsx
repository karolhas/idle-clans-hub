import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import InstallApp from "@/components/install/InstallApp";
import { useInstallStore } from "@/lib/store/installStore";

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
  useInstallStore.setState({ installEvent: null });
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
    expect(screen.getByText("Auto-start on device login")).toBeInTheDocument();
    expect(screen.getByText("Launch at startup")).toBeInTheDocument();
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
});
