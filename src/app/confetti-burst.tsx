"use client";

import { useSyncExternalStore } from "react";
import Confetti from "react-confetti";

function subscribe(onChange: () => void) {
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  window.addEventListener("resize", onChange);
  motionQuery.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("resize", onChange);
    motionQuery.removeEventListener("change", onChange);
  };
}

// The server has no window. A size of 0 renders nothing on the server and in
// the first client pass, so hydration matches.
const serverSize = () => 0;

/** One burst of confetti over the whole viewport when the page loads. */
export function ConfettiBurst() {
  const width = useSyncExternalStore(
    subscribe,
    () => window.innerWidth,
    serverSize,
  );
  const height = useSyncExternalStore(
    subscribe,
    () => window.innerHeight,
    serverSize,
  );
  const reducedMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );

  if (reducedMotion || width === 0) return null;

  return (
    <Confetti
      width={width}
      height={height}
      recycle={false}
      numberOfPieces={400}
      style={{ position: "fixed", inset: 0, pointerEvents: "none" }}
    />
  );
}
