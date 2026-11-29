"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const CareerRun = dynamic(() => import("./career-run"), {
  ssr: false,
  loading: () => <GameFrame />,
});

function GameFrame() {
  return <div className="aspect-[384/216] w-full rounded-xl border border-zinc-200 bg-zinc-950 dark:border-zinc-800" />;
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
    <section id="career-run" aria-labelledby="career-run-heading" ref={ref} className="mt-16">
      <h2 id="career-run-heading" className="text-3xl font-bold tracking-tight md:text-4xl">
        Career Run
      </h2>
      <p className="mt-3 max-w-xl text-base text-muted-foreground">
        A pixel side scroller through the jobs above. Accenture, then Pinterest, then Canva. Press Go and Matty runs.
        Tap the game to jump. The rest of the page still scrolls.
      </p>
      <div className="mt-6">{ready ? <CareerRun /> : <GameFrame />}</div>
    </section>
  );
}
