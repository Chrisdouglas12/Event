"use client";

import { useEffect } from "react";

type LandingScrollTarget = number | string | Element;

type LandingScrollOptions = {
  offset?: number;
  immediate?: boolean;
  duration?: number;
  lock?: boolean;
  force?: boolean;
};

export function scrollLandingTo(
  target: LandingScrollTarget,
  options: LandingScrollOptions = {}
) {
  const behavior: ScrollBehavior = options.immediate ? "instant" : "smooth";
  const offset = options.offset ?? 0;

  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior });
    return;
  }

  const element =
    typeof target === "string" ? document.querySelector(target) : target;
  if (!element) return;

  const top = element.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior });
}

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    root.classList.add("native-smooth-scroll");
    return () => root.classList.remove("native-smooth-scroll");
  }, []);

  return null;
}
