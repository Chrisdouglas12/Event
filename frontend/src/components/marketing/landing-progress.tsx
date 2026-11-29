"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

export type TraceNode = {
  id: string;
  label: string;
  scene: string;
  /** Document-space Y of the waypoint. */
  top: number;
  /** 0..1 position of the waypoint in the page. */
  progress: number;
};

export type LandingProgressSnapshot = {
  progress: number;
  scrollY: number;
  viewport: number;
  docHeight: number;
  activeScene: string;
  activeLabel: string;
  nodes: TraceNode[];
};

type Subscriber = (snapshot: LandingProgressSnapshot) => void;

type LandingProgressApi = {
  get: () => LandingProgressSnapshot;
  subscribe: (subscriber: Subscriber) => () => void;
};

const EMPTY: LandingProgressSnapshot = {
  progress: 0,
  scrollY: 0,
  viewport: 1,
  docHeight: 1,
  activeScene: "hero",
  activeLabel: "Hero",
  nodes: [],
};

const EMPTY_LAYOUT = {
  viewport: 1,
  docHeight: 1,
  maxScroll: 1,
  nodes: [] as TraceNode[],
};

const LandingProgressContext = createContext<LandingProgressApi | null>(null);

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function LandingProgressProvider({ children }: { children: ReactNode }) {
  const snapshot = useRef<LandingProgressSnapshot>(EMPTY);
  const layout = useRef(EMPTY_LAYOUT);
  const subscribers = useRef(new Set<Subscriber>());
  const frame = useRef(0);
  const needsMeasure = useRef(true);

  const publish = useCallback(() => {
    frame.current = 0;
    const { viewport, docHeight, maxScroll, nodes } = layout.current;
    const scrollY = Math.max(
      0,
      window.scrollY || document.documentElement.scrollTop || 0
    );
    const progress = clamp(scrollY / maxScroll, 0, 1);
    const marker = scrollY + viewport * 0.42;

    let active = nodes[0];
    for (const node of nodes) {
      if (node.top > marker) break;
      active = node;
    }

    snapshot.current = {
      progress,
      scrollY,
      viewport,
      docHeight,
      activeScene: active?.scene ?? "hero",
      activeLabel: active?.label ?? "Hero",
      nodes,
    };

    subscribers.current.forEach((subscriber) => subscriber(snapshot.current));
  }, []);

  const measureLayout = useCallback(() => {
    const doc = document.documentElement;
    const viewport = window.innerHeight || 1;
    const docHeight = doc.scrollHeight || viewport;
    const maxScroll = Math.max(1, docHeight - viewport);
    const scrollY = Math.max(0, window.scrollY || doc.scrollTop || 0);

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-trace-node]")
    )
      .map((element, index) => {
        const top = element.getBoundingClientRect().top + scrollY;
        return {
          id: element.dataset.traceId || `waypoint-${index}`,
          label: element.dataset.traceLabel || "Waypoint",
          scene: element.dataset.scene || "road",
          top,
          progress: clamp(top / maxScroll, 0, 1),
        };
      })
      .sort((a, b) => a.top - b.top);

    layout.current = { viewport, docHeight, maxScroll, nodes };
    needsMeasure.current = false;
    publish();
  }, [publish]);

  const schedule = useCallback(
    (measure = false) => {
      if (measure) needsMeasure.current = true;
      if (frame.current) return;
      frame.current = requestAnimationFrame(() => {
        if (needsMeasure.current) measureLayout();
        else publish();
      });
    },
    [measureLayout, publish]
  );

  const subscribe = useCallback((subscriber: Subscriber) => {
    subscribers.current.add(subscriber);
    subscriber(snapshot.current);
    return () => {
      subscribers.current.delete(subscriber);
    };
  }, []);

  useEffect(() => {
    measureLayout();

    const onScroll = () => schedule();
    const onLayoutChange = () => schedule(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLayoutChange, { passive: true });

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(onLayoutChange)
        : null;
    observer?.observe(document.body);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayoutChange);
      observer?.disconnect();
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [measureLayout, schedule]);

  const api = useMemo<LandingProgressApi>(
    () => ({ get: () => snapshot.current, subscribe }),
    [subscribe]
  );

  return (
    <LandingProgressContext.Provider value={api}>
      {children}
    </LandingProgressContext.Provider>
  );
}

export function useOptionalLandingProgress(): LandingProgressApi | null {
  return useContext(LandingProgressContext);
}

export function useLandingProgress(): LandingProgressApi {
  const api = useOptionalLandingProgress();
  if (!api) {
    throw new Error(
      "useLandingProgress must be used inside <LandingProgressProvider>"
    );
  }
  return api;
}

export function useLandingProgressSubscription(callback: Subscriber) {
  const api = useLandingProgress();
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(
    () => api.subscribe((snapshot) => callbackRef.current(snapshot)),
    [api]
  );
}
