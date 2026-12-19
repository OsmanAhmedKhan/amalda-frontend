"use client";

import { useEffect } from "react";

export default function ZoomLock() {
  useEffect(() => {
    // 1. Block desktop/laptop trackpad pinch-zoom and Ctrl/Cmd + mouse wheel
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };

    // 2. Block desktop keyboard zoom shortcuts (Ctrl/Cmd + '+', '-', '=', '0')
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === "+" || e.key === "-" || e.key === "=" || e.key === "_" || e.key === "0")
      ) {
        e.preventDefault();
      }
    };

    // 3. Block iOS Safari pinch gestures
    const onGesture = (e: Event) => {
      e.preventDefault();
    };

    // 4. Block 2-finger pinch zoom on mobile/tablet touchscreens
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };

    // 5. Block double-tap zoom on mobile while keeping normal button/link taps responsive
    let lastTouchEnd = 0;
    const onTouchEnd = (e: TouchEvent) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        const target = e.target as HTMLElement | null;
        if (target && !target.closest("input, textarea, select")) {
          e.preventDefault();
        }
      }
      lastTouchEnd = now;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown, { passive: false });
    document.addEventListener("gesturestart", onGesture, { passive: false });
    document.addEventListener("gesturechange", onGesture, { passive: false });
    document.addEventListener("gestureend", onGesture, { passive: false });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("touchend", onTouchEnd, { passive: false });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("gesturestart", onGesture);
      document.removeEventListener("gesturechange", onGesture);
      document.removeEventListener("gestureend", onGesture);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return null;
}
