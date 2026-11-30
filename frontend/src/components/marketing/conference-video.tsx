"use client";

import { useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const VIDEO_SRC =
  "https://www.youtube.com/embed/aF8cFQNpWYg?autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1";

export function ConferenceVideo() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(true);

  const sendCommand = (func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "https://www.youtube.com"
    );
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    sendCommand("setVolume", nextMuted ? [0] : [100]);
    sendCommand(nextMuted ? "mute" : "unMute");
    setMuted(nextMuted);
  };

  return (
    <section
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
                ref={iframeRef}
                src={VIDEO_SRC}
                title="IHGC 2026 conference video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>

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
          </div>
        </div>
      </div>
    </section>
  );
}
