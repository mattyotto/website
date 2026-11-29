"use client";

import { useEffect, useRef, useState } from "react";
import { createGame, type Input } from "./engine";
import { GO_BAND } from "./present";
import type { Mode } from "./types";
import { VIEW_H, VIEW_W } from "./types";

const JUMP_KEYS = new Set(["ArrowUp", " ", "Spacebar", "w", "W"]);

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

export default function CareerRun() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ReturnType<typeof createGame> | null>(null);
  const engagedRef = useRef(false);
  const keysRef = useRef(new Set<string>());
  const jumpRef = useRef(false);
  const activeRef = useRef(true);
  const modeRef = useRef<Mode>("title");
  const [mode, setMode] = useState<Mode>("title");
  const [live, setLive] = useState("Career Run. Press Go. Matty runs, and you jump.");
  const [engaged, setEngaged] = useState(false);
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [failed, setFailed] = useState(false);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  function engage(next: boolean) {
    engagedRef.current = next;
    setEngaged(next);
    if (!next) keysRef.current.clear();
  }

  function setModeBoth(next: Mode) {
    modeRef.current = next;
    setMode(next);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let game: ReturnType<typeof createGame>;
    try {
      game = createGame(canvas, {
        reducedMotion: query.matches,
        onMode: (info) => {
          setModeBoth(info.mode);
          setLive(info.announcement);
        },
      });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    apiRef.current = game;
    const onMotion = () => {
      setReduced(query.matches);
      game.setReducedMotion(query.matches);
    };
    query.addEventListener("change", onMotion);

    const blockTouch = (event: TouchEvent) => {
      event.preventDefault();
    };
    canvas.addEventListener("touchstart", blockTouch, { passive: false });
    canvas.addEventListener("touchmove", blockTouch, { passive: false });

    let raf = 0;
    const loop = (now: number) => {
      const keys = keysRef.current;
      const keyOn = engagedRef.current;
      const input: Input = {
        jump: jumpRef.current || (keyOn && (keys.has(" ") || keys.has("Spacebar") || keys.has("ArrowUp") || keys.has("w") || keys.has("W"))),
      };
      game.setActive(activeRef.current);
      game.setInput(input);
      game.frame(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      query.removeEventListener("change", onMotion);
      canvas.removeEventListener("touchstart", blockTouch);
      canvas.removeEventListener("touchmove", blockTouch);
      game.destroy();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!frame || !canvas) return;
    const fit = () => {
      const max = frame.clientWidth;
      if (max >= VIEW_W) {
        const scale = Math.max(1, Math.floor(max / VIEW_W));
        setBox({ w: VIEW_W * scale, h: VIEW_H * scale });
      } else {
        setBox({ w: Math.max(1, Math.floor(max)), h: Math.max(1, Math.round((max * VIEW_H) / VIEW_W)) });
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const seen = new IntersectionObserver(([entry]) => {
      activeRef.current = Boolean(entry?.isIntersecting);
    });
    seen.observe(shell);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (event.key === "Escape") {
        engage(false);
        return;
      }
      if (!engagedRef.current || !JUMP_KEYS.has(event.key)) return;
      event.preventDefault();
      keysRef.current.add(event.key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      keysRef.current.delete(event.key);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (shellRef.current?.contains(event.target as Node)) engage(true);
      else engage(false);
    };
    const onBlur = () => {
      keysRef.current.clear();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  const band = mode === "title" ? GO_BAND.title : mode === "levelup" ? GO_BAND.levelup : mode === "end" ? GO_BAND.end : null;
  const actionLabel = mode === "title" ? "Go" : mode === "levelup" ? "Continue" : mode === "end" ? "Again" : null;

  return (
    <div ref={shellRef}>
      <div
        ref={frameRef}
        className={`overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 shadow-sm dark:border-zinc-800 ${
          engaged ? "ring-2 ring-amber-500/80" : ""
        }`}
      >
        <div className="flex justify-center">
          {failed ? (
            <p className="px-4 py-16 text-center text-sm text-zinc-300">This browser could not start the game.</p>
          ) : (
            <div className="relative" style={{ width: box ? box.w : "100%" }}>
              <canvas
                ref={canvasRef}
                width={VIEW_W}
                height={VIEW_H}
                aria-label="Career Run. Matty runs forward. Tap or click to jump."
                className="block h-auto max-w-full select-none"
                style={{
                  imageRendering: "pixelated",
                  touchAction: "none",
                  width: box ? `${box.w}px` : "100%",
                  height: box ? `${box.h}px` : "auto",
                }}
                onPointerDown={(event) => {
                  if (modeRef.current !== "play") return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  jumpRef.current = true;
                  engage(true);
                }}
                onPointerUp={() => {
                  jumpRef.current = false;
                }}
                onPointerCancel={() => {
                  jumpRef.current = false;
                }}
                onContextMenu={(event) => event.preventDefault()}
              />
              {band && actionLabel && (
                <button
                  type="button"
                  className="absolute z-10 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDC57]"
                  style={{
                    left: "50%",
                    top: `${(band.y / VIEW_H) * 100}%`,
                    width: `${(band.w / VIEW_W) * 100}%`,
                    height: `${(band.h / VIEW_H) * 100}%`,
                    transform: "translateX(-50%)",
                    touchAction: "none",
                  }}
                  aria-label={actionLabel}
                  onClick={(event) => {
                    event.stopPropagation();
                    engage(true);
                    if (mode === "title" || mode === "end") apiRef.current?.start();
                    else apiRef.current?.advance();
                  }}
                >
                  <span className="sr-only">{actionLabel}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Matty runs on his own. Tap or click the game to jump. Space, up, or W also jump. Esc gives those keys back to the page.
      </p>
      {reduced && (
        <p className="mt-1 text-xs text-muted-foreground">
          Reduced motion is on. The run still plays, without camera shake or drifting backgrounds.
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
