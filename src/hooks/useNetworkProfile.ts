"use client";

import { useSyncExternalStore } from "react";

interface NetworkInformation extends EventTarget {
  effectiveType?: "slow-2g" | "2g" | "3g" | "4g";
  saveData?: boolean;
  downlink?: number;
  rtt?: number;
}

type NavigatorWithConnection = Navigator & {
  connection?: NetworkInformation;
  mozConnection?: NetworkInformation;
  webkitConnection?: NetworkInformation;
};

export interface NetworkProfile {
  isOffline: boolean;
  isConstrained: boolean;
  saveData: boolean;
  effectiveType: string;
  shouldPrefetch: boolean;
  pollIntervalMs: number | false;
  observerRootMargin: string;
  pdfDpr: number;
}

const DEFAULT_SNAPSHOT: NetworkProfile = {
  isOffline: false,
  isConstrained: false,
  saveData: false,
  effectiveType: "4g",
  shouldPrefetch: false,
  pollIntervalMs: 3500,
  observerRootMargin: "400px 0px",
  pdfDpr: 2,
};

let cachedSnapshot: NetworkProfile = DEFAULT_SNAPSHOT;

function getConnection(): NetworkInformation | undefined {
  if (typeof navigator === "undefined") return undefined;
  const nav = navigator as NavigatorWithConnection;
  return nav.connection || nav.mozConnection || nav.webkitConnection;
}

function getClientSnapshot(): NetworkProfile {
  if (typeof window === "undefined") return DEFAULT_SNAPSHOT;

  const isOffline = !navigator.onLine;
  const conn = getConnection();
  const saveData = Boolean(conn?.saveData);
  const effectiveType = conn?.effectiveType || "4g";
  const downlink = typeof conn?.downlink === "number" ? conn.downlink : 10;

  const isConstrained =
    saveData ||
    effectiveType === "slow-2g" ||
    effectiveType === "2g" ||
    effectiveType === "3g" ||
    downlink < 1.5;

  // Keep RSC prefetch disabled globally to prevent parallel bursts on Cloudflare Workers Free
  const shouldPrefetch = false;
  const pollIntervalMs: number | false = isOffline ? false : isConstrained ? 10000 : 3500;
  const observerRootMargin = isConstrained ? "120px 0px" : "450px 0px";
  const pdfDpr = isConstrained ? 1 : Math.min(window.devicePixelRatio || 1, 2);

  if (
    cachedSnapshot.isOffline === isOffline &&
    cachedSnapshot.isConstrained === isConstrained &&
    cachedSnapshot.saveData === saveData &&
    cachedSnapshot.effectiveType === effectiveType &&
    cachedSnapshot.pdfDpr === pdfDpr
  ) {
    return cachedSnapshot;
  }

  cachedSnapshot = {
    isOffline,
    isConstrained,
    saveData,
    effectiveType,
    shouldPrefetch,
    pollIntervalMs,
    observerRootMargin,
    pdfDpr,
  };

  return cachedSnapshot;
}

function getServerSnapshot(): NetworkProfile {
  return DEFAULT_SNAPSHOT;
}

function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  const conn = getConnection();
  conn?.addEventListener("change", callback);

  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
    conn?.removeEventListener("change", callback);
  };
}

export function useNetworkProfile(): NetworkProfile {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
