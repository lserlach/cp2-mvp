"use client";

import { useCallback, useRef, useState } from "react";
import { AI_STATUS_MESSAGES } from "@/lib/ai/simulator";

export function useAIGeneration() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async <T>(fn: (signal: AbortSignal) => Promise<T>, duration = 1500): Promise<T | null> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    const stepMs = duration / AI_STATUS_MESSAGES.length;
    let step = 0;
    const interval = setInterval(() => {
      if (step < AI_STATUS_MESSAGES.length) {
        setStatus(AI_STATUS_MESSAGES[step]);
        step++;
      }
    }, stepMs);

    try {
      const result = await fn(controller.signal);
      return result;
    } catch (e) {
      if ((e as Error).name === "AbortError") return null;
      throw e;
    } finally {
      clearInterval(interval);
      setLoading(false);
      setStatus(null);
      abortRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setLoading(false);
    setStatus(null);
  }, []);

  return { loading, status, run, cancel };
}
