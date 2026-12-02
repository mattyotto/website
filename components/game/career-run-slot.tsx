"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const CareerRun = dynamic(() => import("./career-run"), {
  ssr: false,
  loading: () => <GameFrame />,
});

function GameFrame() {
  return <div className="mx-auto aspect-square w-full max-w-[520px] rounded-xl border border-zinc-200 bg-zinc-950 dark:border-zinc-800" />;
}

export function CareerRunSlot() {
  const ref = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "280px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="career-run" aria-label="Career Run" ref={ref} className="mx-auto w-full max-w-[520px]">
      {ready ? <CareerRun /> : <GameFrame />}
    </section>
  );
}
