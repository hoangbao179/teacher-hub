import { createScorer, type Scorer } from "pronunciada";
import wasm from "pronunciada/pronunciada-module.wasm?url";
import type { Target } from "../content/targets";
const base =
  "https://huggingface.co/spaces/kimitonatsu/pronunciada/resolve/72972cb12db1f08c947906f96cade9fca1afb680/models/";
let scorer: Scorer | undefined;
const loaded = new Map<string, number>();
let last = 0;
self.onmessage = async ({
  data,
}: {
  data: { samples: Float32Array; target: Target };
}) => {
  try {
    scorer ??= await createScorer({
      lang: "en",
      model: base + "model.onnx",
      bundle: base + "pronunciada-en.bin",
      locateFile: () => wasm,
      onProgress: ({ url, loaded: bytes }) => {
        loaded.set(url, bytes);
        const mb = Math.floor(
          [...loaded.values()].reduce((a, b) => a + b, 0) / 1e6,
        );
        if (mb > last) {
          last = mb;
          self.postMessage({
            status:
              mb >= 61 ? "Đang khởi tạo…" : "Đang tải " + mb + " / 62 MB…",
          });
        }
      },
    });
    self.postMessage({ status: "Đang phân tích giọng nói…" });
    self.postMessage({ result: scorer.score(data.samples, data.target) });
  } catch {
    self.postMessage({ error: true });
  }
};
