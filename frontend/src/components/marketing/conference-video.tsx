"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";

const VIDEO_SRC =
  "https://www.youtube.com/embed/aF8cFQNpWYg?autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1";
const YOUTUBE_ORIGIN = "https://www.youtube.com";

type YouTubeMessage = {
  event?: string;
  data?: number | string;
  info?: number | string;
};

export function ConferenceVideo() {
  const sectionRef = useRef<HTMLElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const readyRef = useRef(false);
  const playingRef = useRef(false);
  const resumeRef = useRef(false);
  const inViewRef = useRef(true);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const sendCommand = useCallback((func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args }),
      YOUTUBE_ORIGIN
    );
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== YOUTUBE_ORIGIN) return;

      let payload: YouTubeMessage;
      try {
        payload =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }

      if (!payload || typeof payload !== "object") return;

      if (payload.event === "onReady") {
        readyRef.current = true;
        setFailed(false);
      }

      if (payload.event === "onError") {
        readyRef.current = false;
        playingRef.current = false;
        setFailed(true);
      }

      if (payload.event === "onStateChange") {
        const state = String(payload.info ?? payload.data);
        playingRef.current = state === "1";
        if (state === "1" && !inViewRef.current) sendCommand("pauseVideo");
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [sendCommand]);

  useEffect(() => {
    readyRef.current = false;
    playingRef.current = false;
    resumeRef.current = false;
  }, [reloadKey]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || failed) return;

    let timer = 0;

    const startTimer = () => {
      timer = window.setTimeout(() => {
        if (!readyRef.current) setFailed(true);
      }, 12000);
    };

    if (typeof IntersectionObserver === "undefined") {
      startTimer();
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        startTimer();
      },
      { rootMargin: "160px" }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [failed, reloadKey]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || failed || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;

        if (entry.isIntersecting) {
          if (resumeRef.current) {
            resumeRef.current = false;
            sendCommand("playVideo");
          }
          return;
        }

        if (playingRef.current) {
          resumeRef.current = true;
          sendCommand("pauseVideo");
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [failed, reloadKey, sendCommand]);

  const toggleMute = () => {
    const nextMuted = !muted;
    sendCommand("setVolume", nextMuted ? [0] : [100]);
    sendCommand(nextMuted ? "mute" : "unMute");
    setMuted(nextMuted);
  };

  const retry = () => {
    readyRef.current = false;
    playingRef.current = false;
    resumeRef.current = false;
    setFailed(false);
    setMuted(true);
    setReloadKey((key) => key + 1);
  };

  return (
    <section
      ref={sectionRef}
      id="conference-video"
      data-scene="sea"
      aria-label="IHGC 2026 conference video"
      className="cv-auto relative"
    >
      <div className="px-6 py-10 sm:px-10 sm:py-12 lg:px-12">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-[28px] border border-[#1F2937] bg-[#0B0F1A] p-3 shadow-[0_24px_60px_rgba(3,12,24,0.28)] sm:p-4">
            <div className="relative aspect-video w-full overflow-hidden rounded-[18px] bg-black ring-1 ring-white/10">
              <iframe
                key={reloadKey}
                ref={iframeRef}
                src={VIDEO_SRC}
                title="IHGC 2026 conference video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 h-full w-full border-0"
              />

              {failed && (
                <div
                  role="alert"
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#050B16]/92 px-6 text-center"
                >
                  <p className="text-sm font-medium text-white/85">
                    The video could not load.
                  </p>
                  <button
                    type="button"
                    onClick={retry}
                    className="inline-flex items-center gap-2 rounded-full bg-[#8EE3D6] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0E1020] transition hover:bg-[#7BD4C7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8EE3D6]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    Retry
                  </button>
                </div>
              )}
            </div>

            {!failed && (
              <div className="flex justify-end px-2 pt-3 sm:px-3">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute video" : "Mute video"}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8EE3D6]"
                >
                  {muted ? (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden />
                  )}
                  {muted ? "Unmute" : "Mute"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
