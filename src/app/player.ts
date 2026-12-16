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
  const src = id && available[id][text];
  stopVoice();
  if (!src) {
    alert("Chưa có bản đọc OmniVoice cho mục này.");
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
