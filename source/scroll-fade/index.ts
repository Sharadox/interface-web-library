"use client";
import { useEffect, type RefObject } from "react";

/** How far each fade reaches into the row, in pixels. */
const FADE = 32;

/** Sets an element's mask: a fade on each edge with more past it (right to left, the start is on the right). */
function paintFade(element: HTMLElement) {
  // Right to left, browsers count the scrolling from 0 down: its size is how far from the start.
  const scrolled = Math.abs(element.scrollLeft);
  const before = scrolled > 1;
  const after = scrolled + element.clientWidth < element.scrollWidth - 1;
  const side = getComputedStyle(element).direction === "rtl" ? "left" : "right";
  const stops = [
    ...(before ? ["transparent", `#000 ${FADE}px`] : []),
    ...(after ? [`#000 calc(100% - ${FADE}px)`, "transparent"] : []),
  ];
  const mask = stops.length ? `linear-gradient(to ${side}, ${stops.join(", ")})` : "";
  element.style.maskImage = mask;
  element.style.setProperty("-webkit-mask-image", mask);
}

/**
 * Softens the edges of a box that scrolls sideways (a phone's section menu, a row of tabs) where it has more to show:
 * a fade (a CSS mask) on the edge with more past it, both edges once scrolled to the middle, none when everything is
 * in view, instead of a hard cut, so it reads as "swipe for more". Follows its scrolling and its size, and the
 * writing direction (right to left: the start is on the right). It sets the element's own `mask-image`.
 *
 * @example
 * const row = useRef<HTMLDivElement>(null);
 * useScrollFade(row);
 * return <nav ref={row} style={{ overflowX: "auto" }}>…</nav>;
 */
export function useScrollFade(reference: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = reference.current!;
    const fade = () => paintFade(element);
    fade();
    element.addEventListener("scroll", fade, { passive: true });
    const observer = new ResizeObserver(fade);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", fade);
      observer.disconnect();
    };
  }, [reference]);
}
