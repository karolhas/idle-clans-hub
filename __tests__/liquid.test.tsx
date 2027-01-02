import { act, fireEvent, render } from "@testing-library/react";
import Liquid from "@/components/ui/Liquid";
import { effectsStore } from "@/lib/store/preferences";
import { getDropShape, Spring } from "@/utils/preferences/liquid";

let pathname = "/";
jest.mock("next/navigation", () => ({ usePathname: () => pathname }));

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

describe("liquid behind a menu", () => {
  const PAGES = ["/", "/search", "/news"];

  const Menu = () => (
    <nav>
      <Liquid items="a" />
      {PAGES.map((href) => (
        <a
          key={href}
          href={href}
          aria-current={href === pathname ? "page" : undefined}
        >
          {href}
        </a>
      ))}
    </nav>
  );
  const getTop = (drop: string) =>
    Number(
      /translateY\((.+?)px\)/.exec(
        document.querySelector<HTMLElement>(`.ic-drop-${drop} > i`)!.style
          .transform
      )![1]
    );

  beforeEach(() => {
    pathname = "/";
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    Object.defineProperties(HTMLElement.prototype, {
      offsetHeight: { configurable: true, get: () => ITEM_HEIGHT },
      offsetTop: {
        configurable: true,
        get() {
          return PAGES.indexOf(this.getAttribute("href")) * ITEM_HEIGHT;
        },
      },
    });
  });

  it("stands behind the open page from the start", () => {
    pathname = "/search";
    render(<Menu />);
    expect(getTop("open")).toBe(ITEM_HEIGHT);
  });

  it("jumps to the next page when effects are off", () => {
    act(() => effectsStore.set(false));
    const { rerender } = render(<Menu />);
    pathname = "/news";
    rerender(<Menu />);
    expect(getTop("open")).toBe(2 * ITEM_HEIGHT);
    act(() => effectsStore.set(true));
  });

  it("flows to the next page over several frames", () => {
    jest.useFakeTimers();
    const { rerender } = render(<Menu />);
    pathname = "/news";
    rerender(<Menu />);
    act(() => jest.advanceTimersByTime(100));
    expect(getTop("open")).toBeGreaterThan(0);
    expect(getTop("open")).toBeLessThan(2 * ITEM_HEIGHT);
    act(() => jest.advanceTimersByTime(2000));
    expect(getTop("open")).toBe(2 * ITEM_HEIGHT);
    jest.useRealTimers();
  });

  it("does not follow a finger", () => {
    const { getByText } = render(<Menu />);
    fireEvent.pointerOver(getByText("/news"), { pointerType: "touch" });
    expect(getTop("pointed")).toBe(0);
  });
});
