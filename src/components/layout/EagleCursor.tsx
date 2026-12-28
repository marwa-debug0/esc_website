"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function EagleCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Step 1: Detect desktop fine pointer & reduced motion
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (finePointer && !reducedMotion) {
      setEnabled(true);
    }
  }, []);

  // Step 2: Attach GSAP tracking once the cursor element is actually mounted
  useEffect(() => {
    if (!enabled) return;
    const el = cursorRef.current;
    if (!el) return;

    document.body.classList.add("esc-eagle-cursor-active");
    // Pin click hotspot directly at the top tip (18, 2) of the 36x32 triangle SVG
    gsap.set(el, { xPercent: -50, yPercent: -6.25, x: -100, y: -100 });

    const xTo = gsap.quickTo(el, "x", { duration: 0.14, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.14, ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      setVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, [role='button']")
      );
      setHovered(interactive);
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      document.body.classList.remove("esc-eagle-cursor-active");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[9999] transition-opacity duration-150 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="transition-transform duration-150 ease-out"
        style={{
          transform: `scale(${hovered ? 1.32 : 1})`,
          transformOrigin: "50% 6.25%",
        }}
      >
        <svg viewBox="0 0 36 32" className="h-[25px] w-7 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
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
    </div>
  );
}
