import { useEffect, useRef, useState } from "react";
import { capture } from "../audio/recorder";

export function useRecorder() {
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
      active.current?.dispose();
      URL.revokeObjectURL(url.current);
    },
    [],
  );
  async function start() {
    setError("");
    setState("asking");
    const id = ++generation.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw new Error();
      window.speechSynthesis?.cancel();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1 },
      });
      if (id !== generation.current || !canvas.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      active.current = capture(stream, canvas.current, tick, (blob) => {
        setState("idle");
        if (!blob) return setError("Không thu được âm thanh. Em thử lại nhé.");
        URL.revokeObjectURL(url.current);
        url.current = URL.createObjectURL(blob);
        setClip({ blob, src: url.current });
      });
      setState("live");
    } catch {
      if (id !== generation.current) return;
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
