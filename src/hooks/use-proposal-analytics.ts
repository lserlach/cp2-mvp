"use client";

import { useEffect, useRef } from "react";
import { useProposalsStore } from "@/stores/proposals-store";

export function useProposalAnalytics(slug: string) {
  const recordView = useProposalsStore((s) => s.recordView);
  const startRef = useRef(0);
  const slugRef = useRef(slug);

  useEffect(() => {
    slugRef.current = slug;
    startRef.current = Date.now();
    recordView(slug);
  }, [slug, recordView]);

  useEffect(() => {
    const saveDuration = () => {
      const seconds = Math.round((Date.now() - startRef.current) / 1000);
      if (seconds > 2) {
        useProposalsStore.getState().recordView(slugRef.current, seconds);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") saveDuration();
    };

    window.addEventListener("beforeunload", saveDuration);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      saveDuration();
      window.removeEventListener("beforeunload", saveDuration);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
}
