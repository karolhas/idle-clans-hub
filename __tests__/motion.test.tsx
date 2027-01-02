import { act, render, screen } from "@testing-library/react";
import CountUp from "@/components/ui/CountUp";
import Segmented from "@/components/ui/Segmented";
import { effectsStore } from "@/lib/store/preferences";

const setLessMotion = (matches: boolean) => {
  window.matchMedia = jest.fn().mockReturnValue({ matches });
};

beforeEach(() => {
  jest.useFakeTimers();
  setLessMotion(false);
  act(() => effectsStore.set(true));
});

afterEach(() => jest.useRealTimers());

describe("number that counts up", () => {
  const LONGER_THAN_COUNTING = 2000;
  const wait = () => act(() => jest.advanceTimersByTime(LONGER_THAN_COUNTING));

  it("starts from zero and stops at the value", () => {
    const { container } = render(<CountUp value={4_774_401} />);
    expect(container).toHaveTextContent(/^0$/);
    wait();
    expect(container).toHaveTextContent("4,774,401");
  });

  it("goes on to a new value", () => {
    const { container, rerender } = render(<CountUp value={100} />);
    wait();
    rerender(<CountUp value={250} />);
    expect(container).toHaveTextContent("100");
    wait();
    expect(container).toHaveTextContent("250");
  });

  it("is there at once when effects are off or the system asks for less motion", () => {
    act(() => effectsStore.set(false));
    const { container, unmount } = render(<CountUp value={100} />);
    expect(container).toHaveTextContent("100");
    unmount();

    act(() => effectsStore.set(true));
    setLessMotion(true);
    expect(render(<CountUp value={100} />).container).toHaveTextContent("100");
  });
});

describe("mark of the chosen button", () => {
  const animate = jest.fn();
  const WIDTH = 80;
  const options = [
    { value: "day", label: "24 hours" },
    { value: "week", label: "7 days" },
  ];

  beforeEach(() => {
    animate.mockClear();
    HTMLElement.prototype.animate = animate;
    HTMLElement.prototype.getBoundingClientRect = () =>
      ({ x: 0, y: 0, width: WIDTH, height: WIDTH }) as DOMRect;
  });

  const buttons = (value: string) => (
    <Segmented label="Time" options={options} value={value} onChange={jest.fn()} />
  );

  it("slides only when another one is chosen", () => {
    const { rerender } = render(buttons("day"));
    expect(animate).not.toHaveBeenCalled();
    rerender(buttons("week"));
    expect(animate).toHaveBeenCalledTimes(1);
    expect(screen.getByText("7 days").closest("button")).toContainElement(
      document.querySelector(".ic-mark")
    );
  });

  it("jumps when effects are off", () => {
    act(() => effectsStore.set(false));
    const { rerender } = render(buttons("day"));
    rerender(buttons("week"));
    expect(animate).not.toHaveBeenCalled();
  });
});
