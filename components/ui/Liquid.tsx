"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { getDropShape, Spring } from "@/utils/preferences/liquid";
import { wantsMotion } from "@/utils/preferences/motion";

const OPEN_PAGE = '[aria-current="page"]';
/** The one behind the open page is on top, and a little slower. */
const DROPS = [
  { name: "pointed", pull: 420 },
  { name: "open", pull: 240 },
];
/** The back of a drop is pulled less than its front, so the drop stretches. */
const BACK = 0.38;

/** One drop: a front, a back that follows it and a neck between them. */
class Drop {
  private readonly head: Spring;
  private readonly tail: Spring;
  private readonly size = new Spring(320, 30);
  private height = 0;
  private readonly parts: HTMLElement[];

  constructor(
    private readonly element: HTMLElement,
    pull: number
  ) {
    this.head = new Spring(pull, 1.6 * Math.sqrt(pull));
    this.tail = new Spring(pull * BACK, 1.9 * Math.sqrt(pull * BACK));
    this.parts = Array.from(element.children) as HTMLElement[];
  }

  /** Flows to the item, or comes up there when it was nowhere. */
  cover(item: HTMLElement) {
    const isNowhere = this.size.value < 0.05;
    this.height = item.offsetHeight;
    this.element.style.setProperty("--height", `${this.height}px`);
    [this.head, this.tail].forEach((end) => {
      if (isNowhere) end.jump(item.offsetTop);
      end.target = item.offsetTop;
    });
    this.size.target = 1;
  }

  leave() {
    this.size.target = 0;
  }

  finish() {
    [this.head, this.tail, this.size].forEach((spring) =>
      spring.jump(spring.target)
    );
    this.draw();
  }

  move(seconds: number): boolean {
    const moving = [this.head, this.tail, this.size].map((spring) =>
      spring.move(seconds)
    );
    this.draw();
    return moving.includes(true);
  }

  private draw() {
    const { head, tail, neck } = getDropShape({
      head: this.head.value,
      tail: this.tail.value,
      height: this.height,
      size: Math.max(0, this.size.value),
      speed: this.head.speed,
    });
    [head, tail, neck].forEach((transform, index) => {
      this.parts[index].style.transform = transform;
    });
  }
}

/**
 * Liquid behind a column of links. One drop stands behind the open page and
 * pours over to the next one, a smaller one follows the pointer, and the two
 * melt together when they meet. Goes first in the element that holds the links.
 */
export default function Liquid({ items }: { items: string }) {
  const pathname = usePathname();
  const layerRef = useRef<HTMLDivElement>(null);
  const showOpenPage = useRef(() => {});

  useLayoutEffect(() => {
    const layer = layerRef.current;
    const column = layer?.parentElement;
    if (!layer || !column) return;

    const [pointed, openPage] = DROPS.map(
      ({ pull }, index) => new Drop(layer.children[index] as HTMLElement, pull)
    );
    let frame = 0;
    let lastTime = 0;

    const run = (now: number) => {
      const seconds = (now - lastTime) / 1000;
      lastTime = now;
      const isMoving = [openPage, pointed]
        .map((drop) => drop.move(seconds))
        .includes(true);
      frame = isMoving ? requestAnimationFrame(run) : 0;
    };
    const flow = () => {
      if (!wantsMotion()) {
        openPage.finish();
        pointed.finish();
      } else if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(run);
      }
    };
    const place = () => {
      const item = column.querySelector<HTMLElement>(OPEN_PAGE);
      if (item) openPage.cover(item);
      else openPage.leave();
    };

    showOpenPage.current = () => {
      place();
      flow();
    };
    const handleOver = ({ target, pointerType }: PointerEvent) => {
      if (pointerType !== "mouse" || !(target instanceof Element)) return;
      const item = target.closest<HTMLElement>(items);
      if (!item) return;
      pointed.cover(item);
      // Over the open page it melts into the drop that is there
      if (item.matches(OPEN_PAGE)) pointed.leave();
      flow();
    };
    const handleLeave = () => {
      pointed.leave();
      flow();
    };
    const handleResize = () => {
      place();
      openPage.finish();
      pointed.finish();
      layer.dataset.ready = "";
    };

    handleResize();
    column.addEventListener("pointerover", handleOver);
    column.addEventListener("pointerleave", handleLeave);
    const observer =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(handleResize)
        : undefined;
    observer?.observe(column);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      column.removeEventListener("pointerover", handleOver);
      column.removeEventListener("pointerleave", handleLeave);
    };
  }, [items]);

  useEffect(() => showOpenPage.current(), [pathname]);

  return (
    <div ref={layerRef} aria-hidden="true" className="ic-liquid">
      {DROPS.map(({ name }) => (
        <div key={name} className={`ic-drop ic-drop-${name}`}>
          <i />
          <i />
          <i />
        </div>
      ))}
    </div>
  );
}

/** Melts near shapes into one, with a thin rim and a light on its upper edge. */
export const LiquidFilter = () => (
  <svg aria-hidden="true" width="0" height="0" className="absolute">
    <filter
      id="ic-liquid"
      x="-10%"
      y="-10%"
      width="120%"
      height="120%"
      colorInterpolationFilters="sRGB"
    >
      <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="soft" />
      <feColorMatrix
        in="soft"
        values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"
        result="shape"
      />
      <feMorphology in="shape" operator="erode" radius="1" result="inside" />
      <feFlood className="ic-liquid-rim" />
      <feComposite in2="shape" operator="in" />
      <feComposite in2="inside" operator="out" result="rim" />
      <feOffset in="inside" dy="2" result="lower" />
      <feFlood className="ic-liquid-light" />
      <feComposite in2="inside" operator="in" />
      <feComposite in2="lower" operator="out" result="light" />
      <feMerge>
        <feMergeNode in="shape" />
        <feMergeNode in="light" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
  </svg>
);
