export function speak(
  text: string,
  slow = false,
  onError = () =>
    window.alert(
      "Thiết bị chưa có giọng Anh–Mỹ. Hãy cài giọng en-US để nghe mẫu.",
    ),
  onPlayed?: () => void,
) {
  if (!window.speechSynthesis) return onError();
  const engine = window.speechSynthesis;
  engine.cancel();
  const voices = engine.getVoices();
  const voice = voices.find(
    (v) => v.lang.replace("_", "-").toLowerCase() === "en-us" && v.localService,
  );
  if (!voice && voices.length) return onError();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  if (voice) utterance.voice = voice;
  utterance.rate = slow ? 0.64 : 0.92;
  utterance.onerror = (e) => {
    if (!["canceled", "interrupted"].includes(e.error)) onError();
  };
  utterance.onend = () => onPlayed?.();
  engine.speak(utterance);
}
