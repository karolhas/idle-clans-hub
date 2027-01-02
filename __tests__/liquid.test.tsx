import { act, fireEvent, render } from "@testing-library/react";
import Liquid from "@/components/ui/Liquid";
import { effectsStore } from "@/lib/store/preferences";
import { getDropShape, Spring } from "@/utils/preferences/liquid";

const FRAME = 1 / 60;
const ITEM_HEIGHT = 40;

describe("spring", () => {
  it("comes to its target and stops there", () => {
    const spring = new Spring(240, 25);
    spring.target = 300;
    let frames = 0;
    while (spring.move(FRAME)) frames += 1;
    expect(spring.value).toBe(300);
    expect(frames * FRAME).toBeLessThan(1);
  });

  it("does not jump after a long pause", () => {
    const spring = new Spring(240, 25);
    spring.target = 300;
    spring.move(60);
    expect(spring.value).toBeLessThan(300);
  });
});

describe("drop", () => {
  const still = { head: 80, tail: 80, height: ITEM_HEIGHT, size: 1, speed: 0 };
  const getScales = (transform: string) =>
    /scale\((.+), (.+)\)/.exec(transform)!.slice(1).map(Number);

  it("covers the whole link when it stands still", () => {
    const { head, tail } = getDropShape(still);
    expect(getScales(head)).toEqual([1, 1]);
    expect(getScales(tail)).toEqual([1, 1]);
  });

  it("has a thinner neck the further it reaches", () => {
    const near = getDropShape({ ...still, head: 120 });
    const far = getDropShape({ ...still, head: 280 });
    expect(getScales(far.neck)[0]).toBeLessThan(getScales(near.neck)[0]);
  });
});

describe("liquid behind a column of links", () => {
  const LINKS = ["/search", "/rankings", "/news"];

  const renderColumn = () =>
    render(
      <div>
        <Liquid items="a" />
        {LINKS.map((href) => (
          <a key={href} href={href}>
            {href}
          </a>
        ))}
      </div>
    );
  const getFront = () =>
    document.querySelector<HTMLElement>(".ic-drop > i")!.style.transform;
  const pointAt = (link: HTMLElement, pointerType = "mouse") => {
    const event = new MouseEvent("pointerover", { bubbles: true });
    Object.assign(event, { pointerType });
    act(() => void link.dispatchEvent(event));
  };
  const HIDDEN = "translateY(0.00px) scale(0.0000, 0.0000)";
  const AT_NEWS = "translateY(80.00px) scale(1.0000, 1.0000)";

  beforeEach(() => {
    jest.useFakeTimers();
    act(() => effectsStore.set(true));
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    Object.defineProperties(HTMLElement.prototype, {
      offsetHeight: { configurable: true, get: () => ITEM_HEIGHT },
      offsetTop: {
        configurable: true,
        get() {
          return LINKS.indexOf(this.getAttribute("href")) * ITEM_HEIGHT;
        },
      },
    });
  });

  afterEach(() => jest.useRealTimers());

  it("comes up under the pointer and goes away with it", () => {
    const { container, getByText } = renderColumn();
    expect(getFront()).toBe(HIDDEN);

    pointAt(getByText("/news"));
    act(() => jest.advanceTimersByTime(2000));
    expect(getFront()).toBe(AT_NEWS);

    fireEvent.pointerLeave(container.firstElementChild!);
    act(() => jest.advanceTimersByTime(2000));
    expect(getFront()).toContain("scale(0.0000, 0.0000)");
  });

  it("is there at once when effects are off", () => {
    act(() => effectsStore.set(false));
    const { getByText } = renderColumn();
    pointAt(getByText("/news"));
    expect(getFront()).toBe(AT_NEWS);
  });

  it("does not follow a finger", () => {
    const { getByText } = renderColumn();
    pointAt(getByText("/news"), "touch");
    act(() => jest.advanceTimersByTime(2000));
    expect(getFront()).toBe(HIDDEN);
  });
});
