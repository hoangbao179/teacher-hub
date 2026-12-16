import { useEffect, useRef, useState } from "react";
import { capture } from "../audio/recorder";

import { useAudio } from "../audio/play";
export function useRecorder() {
  const { audio } = useAudio();
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<ReturnType<typeof capture> | null>(null);
  const url = useRef("");
  const [clip, setClip] = useState<{ blob: Blob; src: string }>();
  const [state, setState] = useState<"idle" | "asking" | "live">("idle");
  const [error, setError] = useState("");
  const [seconds, tick] = useState(0);
  const generation = useRef(0);
  useEffect(
    () => () => {
      generation.current++;
      audio.lock(false);
      active.current?.dispose();
      URL.revokeObjectURL(url.current);
    },
    [audio],
  );
  async function start() {
    if (audio.snapshot().locked) return;
    audio.lock(true);
    setClip(undefined);
    URL.revokeObjectURL(url.current);
    url.current = "";
    tick(0);
    setError("");
    setState("asking");
    const id = ++generation.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw new Error();

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1 },
      });
      if (id !== generation.current || !canvas.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      active.current = capture(stream, canvas.current, tick, (blob) => {
        if (id !== generation.current) return;
        active.current = null;
        audio.lock(false);
        setState("idle");
        if (!blob) return setError("Không thu được âm thanh. Em thử lại nhé.");
        URL.revokeObjectURL(url.current);
        url.current = URL.createObjectURL(blob);
        setClip({ blob, src: url.current });
      });
      setState("live");
    } catch {
      if (id !== generation.current) return;
      audio.lock(false);
      setError(
        "Không mở được micro. Kiểm tra quyền thu âm, kết nối HTTPS và trình duyệt.",
      );
      setState("idle");
    }
  }
  return {
    canvas,
    clip,
    state,
    error,
    seconds,
    start,
    stop: () => active.current?.stop(),
  };
}
