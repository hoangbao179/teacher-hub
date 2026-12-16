import type { SentenceScore } from "pronunciada";
import type { Target } from "../content/targets";

export function createProvider() {
  const spawn = () =>
    new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });
  let worker: Worker | undefined;
  let cancel: (() => void) | undefined;
  let timer: number | undefined;
  function release() {
    window.clearTimeout(timer);
    if (worker) {
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
      worker.terminate();
    }
    worker = undefined;
    cancel?.();
    cancel = undefined;
  }
  return {
    release,
    interrupt() {
      if (cancel) release();
    },
    score(
      samples: Float32Array,
      target: Target,
      status: (value: string) => void,
    ) {
      return new Promise<SentenceScore>((resolve, reject) => {
        if (cancel) return reject(new Error("Busy"));
        window.clearTimeout(timer);
        worker ??= spawn();
        cancel = () => reject(new Error("AI unavailable"));
        const fail = release;
        timer = window.setTimeout(fail, 150000);
        worker.onerror = fail;
        worker.onmessageerror = fail;
        worker.onmessage = ({ data }) => {
          if (data.error) return fail();
          if (data.status) return status(data.status);
          window.clearTimeout(timer);
          cancel = undefined;
          timer = window.setTimeout(release, 60000);
          resolve(data.result);
        };
        worker.postMessage({ samples, target }, [samples.buffer]);
      });
    },
  };
}
