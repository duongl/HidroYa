import paths from "@/audio.json";
import { voices, ids, type Speaker } from "@/voices";

let playing: HTMLAudioElement | undefined;
let region: Speaker = "vi-north";
const available: Record<Speaker, Record<string, string>> = structuredClone(
  paths,
);
export function applyCatalog(clips: Record<string, string>[]) {
  for (const { voice_id, phrase, path } of clips) {
    const id = ids.find((x) => x === voice_id);
    if (
      id &&
      typeof phrase === "string" &&
      path?.startsWith("/audio/" + id + "/") &&
      /^\/audio\/[a-z-]+\/[0-9a-f]{16}\.mp3$/.test(path)
    ) {
      available[id][phrase] = path;
    }
  }
}
export function stopVoice() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  const old = playing;
  playing = undefined;
  if (old) old.pause();
}
export function setRegion(id: Speaker) {
  if (id.startsWith("vi-")) region = id;
}
export function listen(text: string, locale: string, rate = 0.85) {
  const id = locale.startsWith("vi")
    ? region
    : ids.find((s) => s === locale.slice(0, 2));
  text = text.trim().normalize();
  const src = id && Object.hasOwn(available[id], text) && available[id][text];
  stopVoice();
  if (!text) return;
  if (!src) {
    if (!window.speechSynthesis)
      return alert("Trình duyệt chưa hỗ trợ đọc văn bản tự nhập.");
    const sample = new SpeechSynthesisUtterance(text);
    sample.lang = locale;
    sample.rate = rate;
    sample.onerror = (e) => {
      if (!["canceled", "interrupted"].includes(e.error))
        alert(
          "Thiết bị chưa đọc được đoạn này. Hãy kiểm tra giọng đọc cho ngôn ngữ đang học.",
        );
    };
    window.speechSynthesis.speak(sample);
    return;
  }
  const media = (playing = new Audio(src));
  media.preservesPitch = true;
  media.playbackRate = rate / 0.85;
  media.onended = () => {
    if (playing === media) playing = undefined;
  };
  media.play().catch(() => {
    if (playing !== media) return;
    playing = undefined;
    alert("Chưa phát được tệp OmniVoice. Hãy kiểm tra kết nối rồi thử lại.");
  });
}
export function preview(id: Speaker) {
  listen(voices[id].demo, id);
}
