"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function CourtLinesCanvas() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paths = Array.from(svg.querySelectorAll<SVGGeometryElement>(".court-stroke"));

    if (reducedMotion) {
      paths.forEach((p) => {
        p.style.strokeDasharray = "none";
        p.style.strokeDashoffset = "0";
      });
      return;
    }

    try {
      const ctx = gsap.context(() => {
        paths.forEach((path) => {
          const length = path.getTotalLength();
          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
        });

        gsap.to(paths, {
          strokeDashoffset: 0,
          stagger: 0.14,
          ease: "none",
          scrollTrigger: {
            trigger: "#hero-court-zone",
            start: "top top",
            end: "bottom+=420 top",
            scrub: 0.7,
          },
        });
      }, svgRef);

      return () => ctx.revert();
    } catch {
      // Fallback safely to static court lines if SVG geometry fails
    }
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1440 1200"
      fill="none"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[1200px] w-full opacity-90"
    >
      {/* Campus outdoor court baseline & sidelines */}
      <rect
        x="48"
        y="36"
        width="1344"
        height="1120"
        stroke="#262523"
        strokeWidth="2"
        className="court-stroke"
      />
      {/* Half-court line */}
      <line
        x1="48"
        y1="560"
        x2="1392"
        y2="560"
        stroke="#262523"
        strokeWidth="2"
        className="court-stroke"
      />
      {/* Center jump circle */}
      <circle
        cx="720"
        cy="560"
        r="140"
        stroke="#262523"
        strokeWidth="2"
        className="court-stroke"
      />
      <circle
        cx="720"
        cy="560"
        r="46"
        stroke="#AF0305"
        strokeOpacity="0.45"
        strokeWidth="2"
        className="court-stroke"
      />
      {/* Upper three-point arc */}
      <path
        d="M 280 36 L 280 180 A 440 380 0 0 0 1160 180 L 1160 36"
        stroke="#262523"
        strokeWidth="2"
        className="court-stroke"
      />
      {/* Volleyball attack line */}
      <line
        x1="48"
        y1="780"
        x2="1392"
        y2="780"
        stroke="#AF0305"
        strokeOpacity="0.3"
        strokeWidth="1.5"
        className="court-stroke"
      />
      {/* Diagonal court tactical arrow */}
      <path
        d="M 180 960 L 520 820 L 920 980 L 1280 700"
        stroke="#AF0305"
        strokeOpacity="0.28"
        strokeWidth="1.5"
        className="court-stroke"
      />
    </svg>
  );
}
