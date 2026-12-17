import { createContext, useContext, useSyncExternalStore } from "react";
import { recordings } from "../content/recordings";

type Clip = { src: string; start: number; end: number } | { src: string; fallback: "speech" };
type Track = { key: string; text: string; clip?: Clip; heard?: () => void };

export function createAudio() {
  let state = { playlist: "", index: 0, key: "", phase: "stopped", rate: 1, locked: false, error: "" };
  const listeners = new Set<() => void>();
  function update(change: Partial<typeof state>) {
    state = { ...state, ...change };
    listeners.forEach((fn) => fn());
  }
  let cleanup = () => {};
  let generation = 0;
  function stop() {
    generation++;
    cleanup();
    cleanup = () => {};
    update({ playlist: "", index: 0, phase: "stopped", key: "", error: "" });
  }
  function play(
    key: string,
    text: string,
    done?: () => void,
    clip?: Clip,
    fixed = false,
    player?: HTMLAudioElement,
  ) {
    if (state.locked) return;
    const toggle = state.key === key;
    stop();
    if (toggle) return;
    const id = generation;
    update({ key, phase: "loading" });
    let timer = window.setTimeout(() => fail(), clip ? 30000 : 20000);
    const fail = (error = "Chưa phát được. Em thử lại nhé.") => {
      if (id !== generation) return;
      stop();
      update({ phase: "error", error });
    };
    function finish() {
      if (id !== generation) return;
      stop();
      done?.();
    }
    function started() {
      if (id === generation) update({ phase: "playing" });
    }
    function speech() {
      if (id !== generation) return;
      window.clearTimeout(timer);
      cleanup();
      const engine = window.speechSynthesis;
      if (!engine || !window.SpeechSynthesisUtterance)
        return fail("Trình duyệt chưa hỗ trợ đọc mẫu.");
      let utterance: SpeechSynthesisUtterance | undefined;
      let delay = 0;
      const read = () => {
        if (id !== generation || utterance) return;
        const voices = engine
          .getVoices()
          .filter((v) => /^en[-_]us$/i.test(v.lang));
        const voice = voices.find((v) => v.localService) ?? voices[0];
        if (!voice)
          return fail("Em cần cài giọng Anh–Mỹ (en-US) để nghe từ này.");
        utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "en-US";
        utterance.voice = voice;
        utterance.rate = state.rate;
        utterance.onstart = started;
        utterance.onend = finish;
        utterance.onerror = () => fail();
        try {
          engine.speak(utterance);
        } catch {
          fail();
        }
      };
      cleanup = () => {
        window.clearTimeout(timer);
        window.clearTimeout(delay);
        engine.removeEventListener("voiceschanged", ready);
        if (utterance) {
          utterance.onstart = utterance.onend = utterance.onerror = null;
          engine.cancel();
        }
      };
      function ready() {
        if (engine.getVoices().some((v) => /^en[-_]us$/i.test(v.lang))) read();
      }
      timer = window.setTimeout(() => fail(), 20000);
      engine.addEventListener("voiceschanged", ready);
      delay = window.setTimeout(read, 1600);
      ready();
    }
    if (!clip && !recordings.has(text)) return speech();
    const a = player ?? new Audio();
    if (clip && "fallback" in clip && !a.canPlayType("audio/ogg")) return speech();
    const fallback = () => {
      if (id === generation && a.onerror) {
        if (fixed || (clip && "start" in clip)) fail();
        else speech();
      }
    };
    cleanup = () => {
      window.clearTimeout(timer);
      a.onended = a.onerror = a.onplaying = a.ontimeupdate = null;
      a.pause();
      a.removeAttribute("src");
      a.load();
    };
    a.src = clip?.src ?? "/ipa/En-us-" + text + ".ogg";
    a.playbackRate = state.rate;
    if ("preservesPitch" in a) a.preservesPitch = true;
    if (clip && "start" in clip) {
      a.currentTime = Math.max(0, clip.start - 0.06);
      a.ontimeupdate = () => {
        if (a.currentTime >= clip.end + 0.08) finish();
      };
    }
    a.onplaying = started;
    a.onended = finish;
    a.onerror = fallback;
    void a.play().catch(fallback);
  }
  return {
    play,
    stop,
    sequence(playlist: string, tracks: Track[], select?: (index: number) => void) {
      if (state.locked) return;
      const cancel = state.playlist === playlist;
      stop();
      if (cancel || !tracks.length) return;
      // Keep the media element activated by the initial user gesture.
      const player = new Audio();
      function next(index: number) {
        const track = tracks[index];
        select?.(index);
        play(track.key, track.text, () => {
          track.heard?.();
          if (index + 1 === tracks.length) return;
          const id = generation;
          const timer = window.setTimeout(() => {
            if (generation === id) next(index + 1);
          }, 700);
          cleanup = () => window.clearTimeout(timer);
          update({ playlist, index, phase: "gap" });
        }, track.clip, false, player);
        if (state.key === track.key) update({ playlist, index });
      }
      next(0);
    },
    lock(locked: boolean) {
      stop();
      update({ locked });
    },
    speed(rate: number) {
      stop();
      update({ rate });
    },
    snapshot: () => state,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}
export const AudioScope = createContext<ReturnType<typeof createAudio> | null>(
  null,
);
export function useAudio() {
  const audio = useContext(AudioScope)!;
  return {
    ...useSyncExternalStore(audio.subscribe, audio.snapshot, audio.snapshot),
    audio,
  };
}
