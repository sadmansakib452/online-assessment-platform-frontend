import { useEffect, useMemo } from "react";
import type { CandidateAttempt } from "@/app/candidate/types/runner";

type BehavioralEventType =
  | "tab_hidden"
  | "tab_visible"
  | "fullscreen_exit"
  | "fullscreen_enter_failed";

export function useBehavioralTracking(params: {
  enabled: boolean;
  attempt: CandidateAttempt | null;
  onEvent: (evt: { type: BehavioralEventType; atIso: string }) => void;
}) {
  const { enabled, attempt, onEvent } = params;

  const isRunning = useMemo(() => {
    return enabled && attempt?.status === "in_progress";
  }, [attempt?.status, enabled]);

  useEffect(() => {
    if (!isRunning) return;

    const onVisibilityChange = () => {
      const atIso = new Date().toISOString();
      if (document.visibilityState === "hidden") {
        onEvent({ type: "tab_hidden", atIso });
      } else if (document.visibilityState === "visible") {
        onEvent({ type: "tab_visible", atIso });
      }
    };

    const onFullscreenChange = () => {
      const atIso = new Date().toISOString();
      // If user leaves fullscreen during an active attempt.
      if (!document.fullscreenElement) {
        onEvent({ type: "fullscreen_exit", atIso });
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, [isRunning, onEvent]);
}

