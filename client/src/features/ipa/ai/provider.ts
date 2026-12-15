import type { SentenceScore } from "pronunciada";
import type { Target } from "../content/targets";

export function createProvider() {
  const worker = new Worker(new URL("./worker.ts", import.meta.url), {
    type: "module",
  });
  let timer: number | undefined;
  function release() {
    window.clearTimeout(timer);
    worker.terminate();
  }
  return {
    release,
    score(
      samples: Float32Array,
      target: Target,
      status: (value: string) => void,
    ) {
      return new Promise<SentenceScore>((resolve, reject) => {
        const fail = () => {
          release();
          reject(new Error("AI unavailable"));
        };
        timer = window.setTimeout(fail, 150000);
        worker.onerror = fail;
        worker.onmessageerror = fail;
        worker.onmessage = ({ data }) => {
          if (data.error) return fail();
          if (data.status) return status(data.status);
          window.clearTimeout(timer);
          resolve(data.result);
        };
        worker.postMessage({ samples, target }, [samples.buffer]);
      });
    },
  };
}
