"use client";

import { useLayoutEffect, useRef } from "react";
import { getDropShape, Spring } from "@/utils/preferences/liquid";
import { wantsMotion } from "@/utils/preferences/motion";

const PULL = 420;
/** The back of a drop is pulled less than its front, so the drop stretches. */
const BACK = 0.38;

/** One drop: a front, a back that follows it and a neck between them. */
class Drop {
  private readonly head = new Spring(PULL, 1.6 * Math.sqrt(PULL));
  private readonly tail = new Spring(PULL * BACK, 1.9 * Math.sqrt(PULL * BACK));
  private readonly size = new Spring(320, 30);
  private height = 0;

  constructor(private readonly element: HTMLElement) {}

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
      (this.element.children[index] as HTMLElement).style.transform = transform;
    });
  }
}

/**
 * Liquid behind a column of links: a drop that comes up under the pointer and
 * pours over to the next link. Goes first in the element that holds the links.
 */
export default function Liquid({ items }: { items: string }) {
  const dropRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = dropRef.current;
    const column = element?.parentElement;
    if (!element || !column) return;

    const drop = new Drop(element);
    let frame = 0;
    let lastTime = 0;

    const run = (now: number) => {
      const isMoving = drop.move((now - lastTime) / 1000);
      lastTime = now;
      frame = isMoving ? requestAnimationFrame(run) : 0;
    };
    const flow = () => {
      if (!wantsMotion()) {
        drop.finish();
      } else if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(run);
      }
    };

    const handleOver = ({ target, pointerType }: PointerEvent) => {
      if (pointerType !== "mouse" || !(target instanceof Element)) return;
      const item = target.closest<HTMLElement>(items);
      if (!item) return;
      drop.cover(item);
      flow();
    };
    const handleLeave = () => {
      drop.leave();
      flow();
    };

    drop.finish();
    column.addEventListener("pointerover", handleOver);
    column.addEventListener("pointerleave", handleLeave);
    return () => {
      cancelAnimationFrame(frame);
      column.removeEventListener("pointerover", handleOver);
      column.removeEventListener("pointerleave", handleLeave);
    };
  }, [items]);

  return (
    <div ref={dropRef} aria-hidden="true" className="ic-drop">
      <i />
      <i />
      <i />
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
