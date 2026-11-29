"use client";

import { useEffect, useRef, useState } from "react";
import { createGame, type Input } from "./engine";
import type { Mode } from "./types";

const GAME_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  " ",
  "Spacebar",
  "a",
  "A",
  "d",
  "D",
  "w",
  "W",
]);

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
  const touchRef = useRef({ left: false, right: false, jump: false });
  const activeRef = useRef(true);
  const [mode, setMode] = useState<Mode>("title");
  const [live, setLive] = useState("Career Run. Press start to play through Accenture, Pinterest, and Canva.");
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let game: ReturnType<typeof createGame>;
    try {
      game = createGame(canvas, {
        reducedMotion: query.matches,
        onMode: (info) => {
          setMode(info.mode);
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

    let raf = 0;
    const loop = (now: number) => {
      const touch = touchRef.current;
      const keys = keysRef.current;
      const keyOn = engagedRef.current;
      const input: Input = {
        left: touch.left || (keyOn && (keys.has("ArrowLeft") || keys.has("a") || keys.has("A"))),
        right: touch.right || (keyOn && (keys.has("ArrowRight") || keys.has("d") || keys.has("D"))),
        jump:
          touch.jump ||
          (keyOn && (keys.has(" ") || keys.has("Spacebar") || keys.has("ArrowUp") || keys.has("w") || keys.has("W"))),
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
      if (max >= 384) {
        const scale = Math.max(1, Math.floor(max / 384));
        setBox({ w: 384 * scale, h: 216 * scale });
      } else {
        setBox({ w: Math.max(1, Math.floor(max)), h: Math.max(1, Math.round((max * 216) / 384)) });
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
      if (!engagedRef.current || !GAME_KEYS.has(event.key)) return;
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

  function hold(which: "left" | "right" | "jump") {
    return {
      onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        touchRef.current[which] = true;
        engage(true);
      },
      onPointerUp: () => {
        touchRef.current[which] = false;
      },
      onPointerCancel: () => {
        touchRef.current[which] = false;
      },
      onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
    };
  }

  const action =
    mode === "title" ? "Start" : mode === "levelup" ? "Continue" : mode === "end" ? "Play again" : null;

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
            <canvas
              ref={canvasRef}
              width={384}
              height={216}
              aria-label="Career Run, a pixel art side scroller"
              className="block h-auto max-w-full"
              style={{
                imageRendering: "pixelated",
                touchAction: "pan-y",
                width: box ? `${box.w}px` : "100%",
                height: box ? `${box.h}px` : "auto",
              }}
            />
          )}
        </div>
      </div>

      {action && (
        <div className="mt-3 flex justify-center">
          <button
            type="button"
            className="inline-flex h-11 items-center justify-center rounded-md bg-amber-600 px-5 text-sm font-medium text-white hover:bg-amber-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            onClick={() => {
              engage(true);
              if (mode === "title" || mode === "end") apiRef.current?.start();
              else apiRef.current?.advance();
            }}
          >
            {action}
          </button>
        </div>
      )}

      <div className="mt-3 grid grid-cols-3 gap-2">
        <button
          type="button"
          aria-label="Move left"
          className="h-14 select-none rounded-lg border border-zinc-300 bg-zinc-100 text-sm font-medium text-zinc-900 active:translate-y-px dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          style={{ touchAction: "none" }}
          {...hold("left")}
        >
          Left
        </button>
        <button
          type="button"
          aria-label="Move right"
          className="h-14 select-none rounded-lg border border-zinc-300 bg-zinc-100 text-sm font-medium text-zinc-900 active:translate-y-px dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          style={{ touchAction: "none" }}
          {...hold("right")}
        >
          Right
        </button>
        <button
          type="button"
          aria-label="Jump"
          className="h-14 select-none rounded-lg border border-amber-700 bg-amber-600 text-sm font-medium text-white active:translate-y-px"
          style={{ touchAction: "none" }}
          {...hold("jump")}
        >
          Jump
        </button>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Arrows or WASD to move. Space to jump. Esc gives the keys back to the page.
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
