export async function mono16k(blob: Blob) {
  const decoder = new OfflineAudioContext(1, 1, 16000);
  const audio = await decoder.decodeAudioData(await blob.arrayBuffer());
  const offline = new OfflineAudioContext(1, audio.length, 16000);
  const source = offline.createBufferSource();
  source.buffer = audio;
  source.connect(offline.destination);
  source.start();
  return (await offline.startRendering()).getChannelData(0).slice();
}
export function capture(
  stream: MediaStream,
  canvas: HTMLCanvasElement,
  tick: (seconds: number) => void,
  finish: (blob: Blob | null) => void,
) {
  let frame = 0;
  let timer = 0;
  let disposed = false;
  let released = false;
  let context: AudioContext | undefined;
  const chunks: Blob[] = [];
  const release = () => {
    if (released) return;
    released = true;
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    stream.getTracks().forEach((track) => track.stop());
    void context?.close().catch(() => {});
    context = undefined;
  };
  try {
    const recorder = new MediaRecorder(stream);
    context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);
    analyser.fftSize = 1024;
    const values = new Uint8Array(analyser.fftSize);
    const ctx = canvas.getContext("2d");
    const start = performance.now();
    function draw() {
      tick(Math.floor((performance.now() - start) / 1000));
      if (ctx) {
        analyser.getByteTimeDomainData(values);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.strokeStyle = "#7351ca";
        ctx.lineWidth = 3;
        values.forEach((v, i) =>
          ctx.lineTo(
            (i * canvas.width) / values.length,
            (v * canvas.height) / 256,
          ),
        );
        ctx.stroke();
      }
      frame = requestAnimationFrame(draw);
    }
    function stop() {
      if (recorder.state !== "inactive") recorder.stop();
      release();
    }
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onerror = () => {
      if (!disposed) finish(null);
      disposed = true;
      release();
    };
    recorder.onstop = () => {
      release();
      if (!disposed)
        finish(
          chunks.length ? new Blob(chunks, { type: recorder.mimeType }) : null,
        );
    };
    recorder.start();
    timer = window.setTimeout(stop, 15000);
    draw();
    return {
      stop,
      dispose() {
        disposed = true;
        stop();
      },
    };
  } catch (error) {
    release();
    throw error;
  }
}

// Reject silence and isolated clicks before starting the model.
export function hasSignal(samples: Float32Array) {
  if (samples.length < 4800) return false;
  let count = 0;
  for (const value of samples)
    if (Math.abs(value) > 0.012 && ++count >= 160) return true;
  return false;
}
