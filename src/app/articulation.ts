// Anatomical landmarks in model space. +Y points up, +Z points toward the lips.
// Jaw opening, lip rounding, tongue tip height, blade height, dorsum height, tip Z.
export type Pose = [number, number, number, number, number, number];
export const poses: Record<string, Pose> = {
  rest: [0.23, 0.12, -0.2, 0.05, 0.12, 0.91],
  open: [1.02, 0.03, -0.81, -0.43, -0.12, 0.86],
  ae: [0.83, -0.22, -0.63, -0.14, -0.23, 0.9],
  mid: [0.51, 0.02, -0.44, 0.03, 0.24, 0.83],
  i: [0.25, -0.32, -0.23, 0.63, 0.45, 0.96],
  e: [0.42, -0.18, -0.36, 0.38, 0.21, 0.95],
  o: [0.76, 0.64, -0.61, -0.25, 0.18, 0.77],
  round: [0.54, 0.77, -0.44, -0.04, 0.41, 0.77],
  u: [0.31, 1, -0.32, 0.02, 0.68, 0.73],
  y: [0.24, 0.94, -0.24, 0.64, 0.43, 0.95],
  unround: [0.28, 0.04, -0.28, 0.16, 0.65, 0.85],
  tip: [0.17, 0.04, 0.5, 0.34, 0.13, 0.96],
  n: [0.23, 0.04, 0.51, 0.37, 0.15, 0.93],
  l: [0.34, 0.04, 0.52, 0.14, -0.04, 0.93],
  s: [0.08, -0.15, 0.03, 0.43, 0.21, 1.01],
  sh: [0.2, 0.36, 0.21, 0.55, 0.13, 0.75],
  retro: [0.24, 0.22, 0.58, 0.29, 0.02, 0.53],
  r: [0.32, 0.29, 0.23, 0.12, 0.26, 0.43],
  front: [0.13, -0.14, -0.18, 0.64, 0.46, 0.95],
  palatal: [0.21, -0.12, -0.22, 0.82, 0.63, 0.98],
  nh: [0.21, -0.12, -0.22, 0.82, 0.63, 0.98],
  back: [0.42, 0.08, -0.31, 0.08, 0.91, 0.75],
  ng: [0.34, 0.06, -0.29, 0.16, 0.91, 0.72],
  velar: [0.36, 0.03, -0.31, 0.07, 0.68, 0.82],
  lip: [0.13, -0.08, -0.19, 0.04, 0.11, 0.85],
  closed: [0, 0.07, -0.15, 0.03, 0.1, 0.9],
  nasal: [0, 0.03, -0.17, 0.02, 0.15, 0.88],
};
const cues: Record<string, string> = {
  open: "Hạ hàm, mở miệng rộng. Thả lỏng lưỡi và giữ đầu lưỡi thấp.",
  ae: "Hạ hàm và kéo nhẹ hai khóe môi sang hai bên. Giữ phần trước lưỡi thấp.",
  mid: "Mở hàm vừa phải, môi thả lỏng. Giữ thân lưỡi ở khoảng giữa khoang miệng.",
  i: "Kéo nhẹ khóe môi, nâng phần trước lưỡi sát vòm cứng. Đầu lưỡi ở sau răng dưới.",
  e: "Môi hơi bè. Nâng phần trước lưỡi vừa phải, giữ đầu lưỡi thấp.",
  o: "Hạ hàm và tròn môi. Giữ đầu lưỡi thấp, kéo thân lưỡi về sau.",
  round: "Tròn môi, nâng phần sau của lưỡi lên vừa phải.",
  u: "Chúm môi, đưa môi ra trước và nâng phần sau của lưỡi.",
  y: "Chúm môi tròn, nâng phần trước của lưỡi lên cao.",
  unround: "Nâng phần sau của lưỡi lên cao, giữ môi tự nhiên, không chu môi.",
  tip: "Đặt đầu lưỡi vào lợi ngay sau răng trên, sau đó nhả ra.",
  l: "Đầu lưỡi chạm lợi sau răng trên. Để hơi lướt qua hai bên lưỡi.",
  n: "Chạm đầu lưỡi vào lợi sau răng trên và để hơi thoát qua mũi.",
  s: "Hai hàm răng gần nhau. Tạo khe hẹp giữa phần trước lưỡi và lợi trên cho hơi đi qua.",
  sh: "Đưa phần trước của lưỡi về phía sau lợi trên, hơi tròn môi.",
  retro: "Nâng đầu lưỡi, cong nhẹ về phía sau gờ lợi trên.",
  r: "Kéo đầu lưỡi hơi lùi và nâng nhẹ, không chạm vòm miệng.",
  front:
    "Đầu lưỡi ở sau răng dưới, mặt lưỡi gần vòm cứng để hơi đi qua khe hẹp.",
  palatal: "Đặt đầu lưỡi thấp. Nâng mặt lưỡi về phía vòm cứng rồi nhả.",
  nh: "Giữ đầu lưỡi thấp, nâng mặt lưỡi chạm ngạc cứng.",
  back: "Nâng phần sau của lưỡi chạm vòm mềm để chặn luồng hơi, sau đó nhả ra.",
  ng: "Nâng phần sau của lưỡi chạm vòm mềm, để hơi thoát qua mũi.",
  velar: "Nâng phần sau của lưỡi gần vòm mềm. Để một khe nhỏ cho hơi thoát ra.",
  lip: "Đưa môi dưới chạm nhẹ cạnh răng trên. Cho hơi thoát qua khe này.",
  closed: "Khép hai môi, giữ hơi trong miệng rồi mở môi để nhả âm.",
  nasal: "Khép môi nhẹ, giữ lưỡi thả lỏng và để hơi đi qua mũi.",
};
export function guidance(pose: string) {
  const [first, ...rest] = pose.split("-");
  const end: Record<string, string> = {
    i: "nâng phần trước lưỡi",
    u: "chúm môi",
    n: "chạm đầu lưỡi vào lợi trên",
    ng: "nâng phần sau lưỡi, cho hơi qua mũi",
    open: "hạ hàm",
    round: "tròn môi",
    o: "tròn môi",
    ae: "mở miệng rộng hơn",
    e: "mở nhẹ hàm",
    mid: "thả lỏng môi",
  };
  return (
    cues[first] +
    (rest.length
      ? " Tiếp theo, " + rest.map((k) => end[k]).join(" rồi ") + "."
      : "")
  );
}
export function between(a: Pose, b: Pose, t: number): Pose {
  const s = Math.max(0, Math.min(t, 1));
  return a.map((x, i) => x + (b[i] - x) * s * s * (3 - 2 * s)) as Pose;
}

// Both renderers use the same clock, including when the view changes mid-sound.
export type Playback = { start: number; slow: boolean };
const stops = new Set(["closed", "tip", "back", "palatal"]);
const nasals = new Set(["nasal", "n", "ng", "nh"]);
export function articulation(sequence: string, time: number | null) {
  const names = sequence.split("-");
  const first = names[0];
  const t = time ?? 0.5;
  let from = first,
    to = first,
    fraction = 0;
  if (t < 0.45) {
    from = "rest";
    fraction = t / 0.45;
  } else if (t >= 1 && names.length > 1) {
    const i = Math.min(Math.floor(t), names.length - 1);
    from = names[i - 1];
    to = names[i];
    fraction = Math.min(1, t - i);
  } else if (t >= 1 && stops.has(first)) {
    to = "mid";
    fraction = t < 1.65 ? (t - 1) / 0.65 : Math.max(0, (2.25 - t) / 0.6);
  }
  const amount = fraction * fraction * (3 - 2 * fraction);
  function blend(match: (name: string) => boolean) {
    return Number(match(from)) * (1 - amount) + Number(match(to)) * amount;
  }
  return {
    pose: between(poses[from], poses[to], fraction),
    bite: blend((name) => name === "lip"),
    nasal: blend((name) => nasals.has(name)),
    closure: blend((name) => stops.has(name)),
    lateral: first === "l",
    phase: t,
    done: time === null || t >= Math.max(2.25, names.length + 0.4),
  };
}
export type Articulation = ReturnType<typeof articulation>;
export function animateSound(
  sequence: string,
  playback: Playback | null,
  draw: (frame: Articulation) => void,
) {
  let id = 0;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  function tick(now: number) {
    const t =
      playback && !media.matches
        ? Math.max(0, now - playback.start) / (playback.slow ? 1250 : 740)
        : null;
    const frame = articulation(sequence, t);
    draw(frame);
    if (!frame.done) id = requestAnimationFrame(tick);
  }
  tick(performance.now());
  return () => cancelAnimationFrame(id);
}
