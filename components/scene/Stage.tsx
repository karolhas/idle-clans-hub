"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { wantsMotion } from "@/utils/preferences/motion";

// The sky is there at once; the picture comes after the page and fades in
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

interface StageProps {
  /** A lower one, for the name of the player. */
  isBanner?: boolean;
  children: ReactNode;
}

/** Top of the home page: words over a picture that follows the pointer a little. */
export default function Stage({ isBanner = false, children }: StageProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  // Out of view the picture stands still, so it costs nothing
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || typeof IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(([{ isIntersecting }]) =>
      scene.toggleAttribute("data-away", !isIntersecting)
    );
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  const lean = (x: number, y: number) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      sceneRef.current?.style.setProperty("--lean-x", x.toFixed(3));
      sceneRef.current?.style.setProperty("--lean-y", y.toFixed(3));
    });
  };

  const handleMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !wantsMotion()) return;
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect();
    lean(
      (event.clientX - left) / width - 0.5,
      (event.clientY - top) / height - 0.5
    );
  };

  return (
    <section
      className={`ic-stage ${isBanner ? "ic-stage-banner" : ""}`}
      onPointerMove={handleMove}
      onPointerLeave={() => lean(0, 0)}
    >
      <div ref={sceneRef} aria-hidden="true" className="sc">
        <HeroScene />
        <i className="sc-scrim" />
      </div>
      <div className="ic-stage-words">{children}</div>
    </section>
  );
}
