"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function EagleCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    setActive(true);
    document.body.classList.add("esc-eagle-cursor-active");

    const el = cursorRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.16, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.16, ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, [role='button'], input, select, textarea")
      );
      setHovered(interactive);
    };

    const onLeave = () => {
      if (el) el.style.opacity = "0";
    };
    const onEnter = () => {
      if (el) el.style.opacity = "1";
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      document.body.classList.remove("esc-eagle-cursor-active");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, []);

  if (!active) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[9999] -translate-x-1/2 -translate-y-1/2 transition-transform duration-150"
      style={{
        transform: `translate(-50%, -50%) scale(${hovered ? 1.32 : 1})`,
      }}
    >
      <svg viewBox="0 0 36 32" className="h-7 w-7 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
        <polygon
          points="18,2 34,29 2,29"
          fill={hovered ? "#AF0305" : "#0B0B0C"}
          stroke="#F3EFE6"
          strokeWidth="2"
        />
        <path
          d="M10 20 L18 13 L26 20 L20 21 L18 25 L16 21 Z"
          fill="#F3EFE6"
        />
      </svg>
    </div>
  );
}
